# B01B CLI runner

Requires macOS/Linux, Python 3, Git, Codex CLI supporting the flags shown in the user's help, and a ChatGPT subscription login with both Astra model IDs available. No API billing is intended; the script rejects API key environment variables and requires a ChatGPT login status. It ignores user configuration to keep both runs comparable. It does not change existing clones or benchmark branches unless you explicitly add --push. No force pushes.

From a checkout of main:

    python3 scripts/run_b01b.py --model 6.2 --image ~/Documents/Project/astra2/personaje.png --quota --push
    python3 scripts/run_b01b.py --model 6.3 --image ~/Documents/Project/astra2/personaje.png --quota --push

Use --model both to execute sequentially (stops on unsuccessful first run). Omit --quota if quota isn't shown; omit --push to keep the submission local. Each run creates a fresh clone under ~/Documents/Project/astra2/ejecuciones (override with --output). It verifies the frozen candidate branch SHA, copies the identical PNG, uses the same prompt and High, and rejects a different input image or prompt in the same output directory. Default timeout is 480 seconds plus short cancellation grace. Ctrl+C cancels the candidate; partial results remain local. The time excludes clone and operator commit/push; it includes cancellation grace if applicable. Raw logs, answer, and metrics stay outside the public runner checkout. The solution alone is committed after a completed run; publish is opt-in. If Git identity or push credentials are unavailable, the solution is still local. If a candidate modifies files outside its scope or the original image, publication is blocked. No automatic retries.

Outputs: per-run repo/, events.jsonl, stderr.log, response.txt (if generated), metrics.json. Input/cache/output and reasoning tokens are parsed only if present; completed-turn subtotals are not a full measure for interrupted runs. Tool item counts refer to observed JSON event IDs/types, not an asserted complete count; time to first streamed content and exact subscription quota are unavailable automatically. Manual quota snapshots are raw notes, not a computed comparable delta. No real model execution was needed to install this runner; validate against the first real trace. Model availability depends on your account and CLI.
