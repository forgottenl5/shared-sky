#!/bin/bash
# MADRID1 runner: 24 counts -> out/madrid1/counts.jsonl (resumes; skips rows already present)
set -euo pipefail; cd "$(dirname "$0")/.."; mkdir -p out/madrid1; O=out/madrid1/counts.jsonl; touch $O
IN=${MADRID_IN:-/mnt/user-data/uploads}
for f in "$IN/Routes_06-08-2026_1125_csv.gz" "$IN/Routes_06-08-2026_1303_csv.gz"; do b=$(basename "$f")
  for ms in "asis 0" "oper 0" "rnd 1" "rnd 2" "rnd 3" "rnd 4" "rnd 5" "band 1" "band 2" "band 3" "band 4" "band 5"; do set -- $ms
    grep -q "\"run\": \"$b\", \"mode\": \"$1\", \"seed\": $2," $O && continue
    python3 planned/madrid1.py "$f" $1 $2 >> $O; echo "$b $1 $2 done"; done; done
