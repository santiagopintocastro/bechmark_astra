"""Parse a single Codex exec --json trace; no token estimation."""
import json
import sys
from pathlib import Path

FIELDS = ("input_tokens", "cached_input_tokens", "output_tokens", "reasoning_tokens")

def parse(lines):
    turns = []
    started = failed = invalid = 0
    for line in lines:
        if not line.strip():
            continue
        try:
            event = json.loads(line)
            if not isinstance(event, dict):
                raise ValueError("not object")
        except (ValueError, TypeError):
            invalid += 1
            continue
        typ = event.get("type")
        if typ == "turn.started":
            started += 1
        elif typ == "turn.failed":
            failed += 1
        elif typ == "turn.completed":
            u = event.get("usage")
            turns.append(u if isinstance(u, dict) else {})
    def total(field):
        values = [t.get(field) for t in turns]
        return sum(values) if values and all(type(v) is int and v >= 0 for v in values) else None
    result = {f: total(f) for f in FIELDS}
    i, o = result["input_tokens"], result["output_tokens"]
    result.update(total_tokens=i+o if i is not None and o is not None else None,
                  completed_turns=len(turns), started_turns=started, failed_turns=failed,
                  malformed_lines=invalid,
                  usage_complete=bool(turns) and started==len(turns) and failed==0 and invalid==0 and i is not None and o is not None,
                  usage_source="turn.completed JSON events; completed-turn subtotals only")
    return result

if __name__ == "__main__":
    print(json.dumps(parse(Path(sys.argv[1]).read_text(encoding="utf-8").splitlines()), indent=2))
