# Astra Benchmark Lab

Small practical coding benchmark: Astra 6.2 vs 6.3. All challenges are standalone reusable prototypes, not throwaway puzzles.

## Challenges
- [B01 — Object animation lab](challenges/B01.md): physically plausible laptop opening, steam and lamp.
- [B02 — Voice mailbox](challenges/B02.md): reliable local-first audio messaging prototype.
- [B03 — Family dashboard](challenges/B03.md): responsive household information display with synthetic data.

## Running the experiment
Read [PROTOCOL.md](PROTOCOL.md) and the assigned challenge only. Each run starts from the same frozen commit in its own branch/worktree, uses a fresh session and identical prompt and tool permissions. Do not inspect competing branches, PRs or sessions. Deliver only under `solutions/Bxx/` on your assigned branch. Never merge into main. No credentials, real household data, paid APIs or external services.

Start each challenge independently. Submit a draft PR against main when done; preserve first submitted HEAD. See [PROMPT.md](PROMPT.md) for the common runner prompt. The evaluator uses [RUBRIC.md](RUBRIC.md) and additional independent tests after submission. No solution is included in the baseline.

## Scope
One run per model per challenge is exploratory, not a statistically robust model ranking. Record actual model, effort, environment, elapsed time, interventions and token usage if exposed. Unknown metrics stay unknown. Compare artifacts before looking at model identity; decide on reuse after scoring. All data must be fictional because this repository is public.
