# B01AR — Reference laptop runner

From the runner checkout on main, git pull --ff-only origin main, then:
    python3 scripts/run_b01ar.py --model 6.2 --image ~/Documents/Projects/astra2/portatil.png --quota --push
    python3 scripts/run_b01ar.py --model 6.3 --image ~/Documents/Projects/astra2/portatil.png --quota --push

Use the same original generated PNG saved as portatil.png. The runner copies and attaches it, checks matching SHA-256 and prompt hash, starts from 67b4cd64b79c83d77ece875091a25304e9e163fc, sets High, limits each candidate to 480 seconds plus cancellation grace, records JSONL and metrics outside the repository, and optionally publishes a completed submission. Quota is recorded manually. Run sequentially, check remaining quota before starting the next model. Existing B01A and B01B branches remain untouched. This harder variant is a separate task, not a repeat under identical conditions.
