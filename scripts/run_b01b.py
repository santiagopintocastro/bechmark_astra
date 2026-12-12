#!/usr/bin/env python3
"""Run the B01B matched benchmark locally; standard library only."""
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

BASE = "65afe5f33318134f4db5e367428bfb63bd643b9b"
REMOTE = "https://github.com/santiagopintocastro/bechmark_astra.git"
MODELS = {"6.2": "gpt-6.2-astra", "6.3": "gpt-6.3-astra"}
PREFIX = "solutions/B01B/"
PROMPT = ROOT / "prompts" / "B01B.txt"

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

def save_delivery(repo, image_hash, branch, publish):
    # Reject changes outside the permitted directory, including pre-existing agent commits.
    names = set(git(repo, "diff", "--name-only", BASE).splitlines())
    names.update(git(repo, "diff", "--name-only", BASE, "HEAD").splitlines())
    status = subprocess.check_output(["git", "-C", str(repo), "status", "--porcelain=v1",
                                      "--no-renames", "-z", "--untracked-files=all"], text=True)
    names.update(e[3:] for e in status.split("\0") if e)
    if any(not n.startswith(PREFIX) for n in names):
        raise RuntimeError("Changes outside solution directory; not committed/pushed.")
    original = repo / PREFIX / "character.png"
    if not original.is_file() or sha256(original.read_bytes()) != image_hash:
        raise RuntimeError("Original character image changed or missing; not committed/pushed.")
    if not any(n != PREFIX + "character.png" for n in names):
        raise RuntimeError("No implementation changes; not committed/pushed.")
    git(repo, "add", "-A", "--", PREFIX)
    staged = subprocess.run(["git", "-C", str(repo), "diff", "--cached", "--quiet"]).returncode
    if staged == 1:
        git(repo, "commit", "-m", "B01B benchmark submission")
    elif staged != 0:
        raise RuntimeError("Unable to inspect staged changes.")
    head = git(repo, "rev-parse", "HEAD")
    if head == BASE:
        raise RuntimeError("No committed implementation.")
    if publish:
        # Never force-push. A concurrent change is rejected by Git.
        git(repo, "push", "origin", "HEAD:refs/heads/" + branch)
    return head

def run_one(version, args, image, prompt, cli_version):
    branch = "v2/b01b/astra-" + version
    model = MODELS[version]
    run = Path(tempfile.mkdtemp(prefix="B01B-" + version + "-", dir=args.output))
    repo = run / "repo"
    log = run / "events.jsonl"
    err = run / "stderr.log"
    answer = run / "response.txt"
    print("\n" + model + " | " + str(run), flush=True)
    subprocess.run(["git", "clone", "--single-branch", "--branch", branch, REMOTE, str(repo)], check=True)
    actual = git(repo, "rev-parse", "HEAD")
    if actual != BASE:
        raise RuntimeError(f"{branch} is not at the frozen baseline ({actual}); refusing to overwrite or rerun.")
    original = repo / PREFIX / "character.png"
    original.parent.mkdir(parents=True, exist_ok=True)
    original.write_bytes(image)
    image_hash = sha256(image)
    meta = {"challenge": "B01B", "model_selected": model, "model_reported": None,
            "reasoning_effort": "high", "client_version": cli_version,
            "baseline_sha": BASE, "branch": branch, "image_sha256": image_hash,
            "prompt_sha256": sha256(prompt.encode("utf-8")), "timeout_seconds": args.timeout,
            "quota_before": snapshot("Antes de " + version, args.quota),
            "quota_unit": "manual snapshot" if args.quota else None,
            "quota_after": None, "quota_comparable": None, "human_interventions": 0,
            "first_visible_text_seconds": None, "submission_sha": None, "published": False}
    write_json(run / "metrics.json", meta)
    cmd = ["codex", "exec", "--ignore-user-config", "--model", model,
           "-c", 'model_reasoning_effort="high"', "--sandbox", "workspace-write",
           "--image", str(original), "--json", "--output-last-message", str(answer), "-"]
    print("Ejecutando (High). Traza: " + str(log), flush=True)
    meta["start_utc"] = utc()
    start = time.monotonic()
    status = "completed"
    with log.open("wb") as out, err.open("wb") as stderr:
        proc = subprocess.Popen(cmd, cwd=repo, stdin=subprocess.PIPE, stdout=out, stderr=stderr,
                                start_new_session=True)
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
            meta["submission_sha"] = save_delivery(repo, image_hash, branch, False)
            if args.push:
                git(repo, "push", "origin", "HEAD:refs/heads/" + branch)
                meta["published"] = True
        except (RuntimeError, subprocess.CalledProcessError) as e:
            meta["delivery_error"] = str(e)
    write_json(run / "metrics.json", meta)
    print(json.dumps({k: meta.get(k) for k in ("model_selected", "status", "wall_seconds",
          "input_tokens", "cached_input_tokens", "output_tokens", "reasoning_tokens",
          "total_tokens", "usage_complete", "submission_sha", "published", "delivery_error")},
          ensure_ascii=False, indent=2))
    print("Métricas: " + str(run / "metrics.json"), flush=True)
    return meta["status"] == "completed" and meta.get("submission_sha") is not None and not meta.get("delivery_error")

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--model", required=True, choices=["6.2", "6.3", "both"])
    p.add_argument("--image", required=True, type=Path)
    p.add_argument("--output", type=Path, default=Path.home() / "Documents/Project/astra2/ejecuciones")
    p.add_argument("--timeout", type=int, default=480)
    p.add_argument("--quota", action="store_true", help="Record manual quota snapshots before/after")
    p.add_argument("--push", action="store_true", help="Publish completed solution only, never raw logs")
    args = p.parse_args()
    if args.timeout <= 0:
        p.error("--timeout must be positive")
    args.output = args.output.expanduser().resolve()
    # Prevent raw traces from accidentally being created inside the runner Git checkout.
    if args.output == ROOT or ROOT in args.output.parents:
        p.error("--output must be outside the runner repository")
    image_path = args.image.expanduser().resolve()
    if not image_path.is_file():
        p.error(f"Image not found: {image_path}")
    image = image_path.read_bytes()
    if not image.startswith(b"\x89PNG\r\n\x1a\n"):
        p.error("Provide the original PNG, not a renamed JPEG or web file")
    if not shutil.which("codex") or not shutil.which("git"):
        p.error("codex and git must be installed")
    if any(os.environ.get(k) for k in ("OPENAI_API_KEY", "CODEX_API_KEY")):
        p.error("API key present in environment. Unset it and use ChatGPT login to avoid API billing.")
    login = subprocess.run(["codex", "login", "status"], capture_output=True, text=True)
    if login.returncode or "chatgpt" not in (login.stdout + login.stderr).lower():
        p.error("ChatGPT subscription login could not be verified. Run codex login status.")
    cli_version = call("codex", "--version")
    prompt = PROMPT.read_text(encoding="utf-8")
    args.output.mkdir(parents=True, exist_ok=True)
    identity = {"image_sha256": sha256(image), "prompt_sha256": sha256(prompt.encode("utf-8")), "baseline_sha": BASE}
    manifest = args.output / "B01B-inputs.json"
    if manifest.exists() and json.loads(manifest.read_text(encoding="utf-8")) != identity:
        p.error("Different image/prompt/baseline already recorded here; use a different --output for a new experiment")
    write_json(manifest, identity)
    print("CLI: " + cli_version + " | image SHA256: " + identity["image_sha256"])
    versions = ("6.2", "6.3") if args.model == "both" else (args.model,)
    for version in versions:
        if not run_one(version, args, image, prompt, cli_version):
            return 1
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, RuntimeError, subprocess.CalledProcessError, ValueError) as e:
        print("Error: " + str(e), file=sys.stderr)
        sys.exit(1)
