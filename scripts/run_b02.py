#!/usr/bin/env python3
"""Run the B02 matched benchmark locally; standard library only."""
import argparse
import collections
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import shutil
import signal
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "metrics"))
from parse_usage import parse

MODELS = {"6.2": "gpt-6.2-astra", "6.3": "gpt-6.3-astra"}
PROMPT = ROOT / "prompts" / "B02.txt"

def utc():
    return dt.datetime.now(dt.timezone.utc).isoformat()

def sha256(data):
    return hashlib.sha256(data).hexdigest()

def call(*args, cwd=None):
    return subprocess.check_output(args, cwd=cwd, text=True).strip()

def git(repo, *args):
    return call("git", "-C", str(repo), *args)

def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def snapshot(label, enabled):
    if not enabled:
        return None
    try:
        return input(label + " (cuota restante 5h y hora de reset, Enter si desconocido): ").strip() or None
    except EOFError:
        return None

def stop(proc):
    if proc.poll() is not None:
        return
    for sig, grace in ((signal.SIGINT, 5), (signal.SIGTERM, 3), (signal.SIGKILL, 2)):
        try:
            os.killpg(proc.pid, sig)
            proc.wait(timeout=grace)
            return
        except ProcessLookupError:
            return
        except subprocess.TimeoutExpired:
            pass

def collect_items(lines):
    items = {}
    malformed = 0
    for line in lines:
        if not line.strip():
            continue
        try:
            event = json.loads(line)
            if not isinstance(event, dict):
                raise ValueError("not object")
        except (ValueError, TypeError):
            malformed += 1
            continue
        item = event.get("item")
        if event.get("type") in ("item.started", "item.updated", "item.completed") and isinstance(item, dict):
            if isinstance(item.get("id"), str):
                items[item["id"]] = {**items.get(item["id"], {}), **item}
    types = ("command_execution", "mcp_tool_call", "web_search", "collab_tool_call", "file_change")
    counts = collections.Counter(i.get("type") for i in items.values() if i.get("type") in types)
    failures = sum(i.get("status") in ("failed", "error", "declined")
                   or (i.get("type") == "command_execution" and type(i.get("exit_code")) is int and i["exit_code"] != 0)
                   for i in items.values() if i.get("type") in types)
    return {"observed_item_counts": dict(counts), "observed_failed_items": failures,
            "item_counts_complete": None, "malformed_item_lines": malformed}

def save_delivery(repo, args, run):
    if git(repo, "rev-parse", "HEAD") != args.commit:
        raise RuntimeError("Unexpected commit; inspect local workspace.")
    names = set(git(repo, "diff", "--name-only", args.commit).splitlines())
    status = subprocess.check_output(["git", "-C", str(repo), "status", "--porcelain=v1",
                                      "--no-renames", "-z", "--untracked-files=all"], text=True)
    names.update(e[3:] for e in status.split("\0") if e)
    if not names.issubset(set(args.scope)):
        raise RuntimeError("Changes outside allowed files; inspect local workspace.")
    if any((repo / name).is_symlink() for name in names):
        raise RuntimeError("Symlink in scope; inspect local workspace.")
    if names:
        git(repo, "add", "-A", "--", *sorted(names))
    patch = subprocess.check_output(["git", "-C", str(repo), "diff", "--cached", "--binary", args.commit])
    (run / "solution.patch").write_bytes(patch)
    return bool(patch)

def run_one(version, args, prompt, cli_version):
    model = MODELS[version]
    run = Path(tempfile.mkdtemp(prefix="B02-" + version + "-", dir=args.output))
    repo = run / "repo"
    log = run / "events.jsonl"
    err = run / "stderr.log"
    answer = run / "response.txt"
    print("\n" + model + " | " + str(run), flush=True)
    repo.mkdir()
    git(repo, "init", "-q")
    git(repo, "fetch", "--depth=1", "--no-tags", args.repo, args.commit)
    git(repo, "checkout", "--detach", "FETCH_HEAD")
    if git(repo, "rev-parse", "HEAD") != args.commit:
        raise RuntimeError("Wrong baseline.")
    # No remote is configured; do not push private material anywhere.
    for path in args.scope:
        if not (repo / path).is_file() or (repo / path).is_symlink():
            raise RuntimeError("Scope file missing or invalid: " + path)
    env = dict(os.environ)
    env.pop("VIRTUAL_ENV", None)
    env.pop("UV_PROJECT_ENVIRONMENT", None)
    subprocess.run(["uv", "sync", "--locked"], cwd=repo, env=env, check=True)
    if git(repo, "status", "--porcelain"):
        raise RuntimeError("Dependency setup changed tracked or unignored files.")
    # Verify the original tests before spending quota; same setup for both runs.
    subprocess.run(["uv", "run", "--offline", "--no-sync", "pytest", "-q", args.test], cwd=repo, env=env, check=True)
    meta = {"challenge": "B02", "model_selected": model, "model_reported": None,
            "reasoning_effort": "high", "client_version": cli_version,
            "baseline_sha": args.commit, "branch": None,
            "prompt_sha256": sha256(prompt.encode("utf-8")), "timeout_seconds": args.timeout,
            "quota_before": snapshot("Antes de " + version, args.quota),
            "quota_unit": "manual snapshot" if args.quota else None,
            "quota_after": None, "quota_comparable": None, "human_interventions": 0,
            "first_visible_text_seconds": None, "submission_sha": None, "published": False, "patch_saved": False, "changes_present": None}
    write_json(run / "metrics.json", meta)
    cmd = ["codex", "exec", "--ignore-user-config", "--model", model,
           "-c", 'model_reasoning_effort="high"', "--sandbox", "workspace-write",
           "--json", "--output-last-message", str(answer), "-"]
    print("Ejecutando (High). Traza: " + str(log), flush=True)
    meta["start_utc"] = utc()
    start = time.monotonic()
    status = "completed"
    with log.open("wb") as out, err.open("wb") as stderr:
        proc = subprocess.Popen(cmd, cwd=repo, stdin=subprocess.PIPE, stdout=out, stderr=stderr,
                                start_new_session=True, env=env)
        try:
            proc.stdin.write(prompt.encode("utf-8"))
            proc.stdin.close()
            while True:
                left = args.timeout - (time.monotonic() - start)
                if left <= 0:
                    if proc.poll() is None:
                        status = "timeout"
                        stop(proc)
                    break
                try:
                    proc.wait(timeout=min(20, left))
                    break
                except subprocess.TimeoutExpired:
                    print(f"  {int(time.monotonic()-start)} s transcurridos", flush=True)
        except KeyboardInterrupt:
            status = "cancelled"
            meta["human_interventions"] += 1
            stop(proc)
        except BrokenPipeError:
            status = "failed"
            stop(proc)
        if proc.returncode != 0 and status == "completed":
            status = "failed"
    meta.update(end_utc=utc(), wall_seconds=round(time.monotonic()-start, 3),
                exit_code=proc.returncode, status=status)
    lines = log.read_text(encoding="utf-8", errors="replace").splitlines()
    meta.update(parse(lines))
    meta.update(collect_items(lines))
    if status != "completed":
        meta["usage_complete"] = False
    if status == "completed" and not meta["completed_turns"]:
        meta["status"] = "no_completed_turn"
    meta["quota_after"] = snapshot("Después de " + version, args.quota)
    write_json(run / "metrics.json", meta)
    if meta["status"] == "completed":
        try:
            if not answer.is_file() or not answer.read_text(encoding="utf-8").strip():
                raise RuntimeError("No final report.")
            meta["changes_present"] = save_delivery(repo, args, run)
            meta["patch_saved"] = True
        except (RuntimeError, subprocess.CalledProcessError) as e:
            meta["delivery_error"] = str(e)
    write_json(run / "metrics.json", meta)
    print(json.dumps({k: meta.get(k) for k in ("model_selected", "status", "wall_seconds",
          "input_tokens", "cached_input_tokens", "output_tokens", "reasoning_tokens",
          "total_tokens", "usage_complete", "patch_saved", "changes_present", "published", "delivery_error")},
          ensure_ascii=False, indent=2))
    print("Métricas: " + str(run / "metrics.json"), flush=True)
    return meta["status"] == "completed" and meta["patch_saved"] and not meta.get("delivery_error")

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--model", required=True, choices=["6.2", "6.3", "both"])
    p.add_argument("--output", type=Path, default=Path.home() / "Documents/Projects/astra2/ejecuciones")
    p.add_argument("--timeout", type=int, default=600)
    p.add_argument("--quota", action="store_true", help="Record manual quota snapshots before/after")
    p.add_argument("--repo", required=True, help="Private repository URL or local clone")
    p.add_argument("--commit", required=True, help="Pinned full commit SHA")
    p.add_argument("--scope", required=True, action="append", help="Allowed file, repeat for each")
    p.add_argument("--test", required=True, help="Existing targeted test file")
    args = p.parse_args()
    if args.timeout <= 0:
        p.error("--timeout must be positive")
    if len(args.commit) != 40 or any(c not in "0123456789abcdef" for c in args.commit):
        p.error("Full lowercase commit SHA required")
    if args.test not in args.scope or any(Path(x).is_absolute() or ".." in Path(x).parts or x.startswith("-") for x in args.scope):
        p.error("Use repository-relative scoped file paths, including the test file")
    args.output = args.output.expanduser().resolve()
    # Prevent raw traces from accidentally being created inside the runner Git checkout.
    if args.output == ROOT or ROOT in args.output.parents:
        p.error("--output must be outside the runner repository")
    if not all(shutil.which(x) for x in ("codex", "git", "uv")):
        p.error("codex, git and uv must be installed")
    if any(os.environ.get(k) for k in ("OPENAI_API_KEY", "CODEX_API_KEY")):
        p.error("API key present in environment. Unset it and use ChatGPT login to avoid API billing.")
    login = subprocess.run(["codex", "login", "status"], capture_output=True, text=True)
    if login.returncode or "chatgpt" not in (login.stdout + login.stderr).lower():
        p.error("ChatGPT subscription login could not be verified. Run codex login status.")
    cli_version = call("codex", "--version")
    prompt = PROMPT.read_text(encoding="utf-8") + "\nAllowed changes: " + ", ".join(args.scope) + "\nTarget test: uv run --offline --no-sync pytest -q " + args.test + "\n"
    args.output.mkdir(parents=True, exist_ok=True)
    identity = {"prompt_sha256": sha256(prompt.encode("utf-8")), "baseline_sha": args.commit}
    manifest = args.output / "B02-inputs.json"
    if manifest.exists() and json.loads(manifest.read_text(encoding="utf-8")) != identity:
        p.error("Different prompt/baseline already recorded here; use a different --output for a new experiment")
    write_json(manifest, identity)
    print("CLI: " + cli_version + " | prompt SHA256: " + identity["prompt_sha256"])
    versions = ("6.2", "6.3") if args.model == "both" else (args.model,)
    for version in versions:
        if not run_one(version, args, prompt, cli_version):
            return 1
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, RuntimeError, subprocess.CalledProcessError, ValueError) as e:
        print("Error: " + str(e), file=sys.stderr)
        sys.exit(1)
