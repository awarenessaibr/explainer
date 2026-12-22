#!/usr/bin/env python3
"""
increment_segments.py

Reads all JSON files in the same directory as this script and increments
every occurrence of the pattern `seg-<number>` by +1.

Matches include (non-exhaustive):
  - "segment_id": "I-002_01_NAR-01_STG_1_pre_boarding.seg-4"
  - "legacy_segment_id": "NAR-01.seg-4"
  - "fact_id": "...seg-5"
  - "target_id": "...seg-76"
  - "source_segment": "seg-4"
  - "target_segment": "seg-13"
  - "proof_evidence_segments": ["...seg-33", "...seg-35", "...seg-6"]
  - free-text references such as "NAR-05.seg-13" or "NAR-06 seg-375"

Usage:
    python3 increment_segments.py --dry-run      # preview only
    python3 increment_segments.py                # apply in-place
    python3 increment_segments.py --backup       # write .bak before modifying
    python3 increment_segments.py --indent 4     # custom JSON indent
"""

import argparse
import json
import re
import shutil
import sys
from pathlib import Path

# Matches "seg-<digits>" as a whole token (word boundaries on both sides)
SEG_PATTERN = re.compile(r'\bseg-(\d+)\b')


def increment_seg_match(match: re.Match) -> str:
    """Replace 'seg-N' with 'seg-(N+1)'."""
    number = int(match.group(1))
    return f'seg-{number + 1}'


def process_value(value):
    """
    Recursively walk a JSON value and increment all seg-NN patterns
    found in strings (both dict keys and values).
    """
    if isinstance(value, str):
        return SEG_PATTERN.sub(increment_seg_match, value)
    elif isinstance(value, dict):
        new_dict = {}
        for k, v in value.items():
            new_key = process_value(k) if isinstance(k, str) else k
            new_dict[new_key] = process_value(v)
        return new_dict
    elif isinstance(value, list):
        return [process_value(item) for item in value]
    else:
        # int, float, bool, None -> unchanged
        return value


def count_seg_references(data) -> int:
    """Count total seg-NN references in a JSON-serializable object."""
    return len(SEG_PATTERN.findall(json.dumps(data, ensure_ascii=False)))


def detect_bom(file_path: Path) -> bool:
    """Return True if the file starts with a UTF-8 BOM."""
    with open(file_path, 'rb') as f:
        return f.read(3) == b'\xef\xbb\xbf'


def process_file(file_path: Path, dry_run: bool, indent: int, backup: bool) -> bool:
    """Process a single JSON file. Returns True on success."""
    print(f"Processing: {file_path.name}")

    encoding = 'utf-8-sig' if detect_bom(file_path) else 'utf-8'

    try:
        with open(file_path, 'r', encoding=encoding) as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        print(f"  ERROR: Invalid JSON: {e}")
        return False
    except OSError as e:
        print(f"  ERROR: Cannot read file: {e}")
        return False

    count = count_seg_references(data)
    if count == 0:
        print("  No seg-NN references found — skipping.")
        return True

    processed = process_value(data)

    if dry_run:
        print(f"  [DRY-RUN] Would update {count} seg-NN reference(s).")
        return True

    if backup:
        backup_path = file_path.with_suffix(file_path.suffix + '.bak')
        shutil.copy2(file_path, backup_path)
        print(f"  Backup saved: {backup_path.name}")

    try:
        with open(file_path, 'w', encoding=encoding) as f:
            json.dump(processed, f, ensure_ascii=False, indent=indent)
            f.write('\n')
    except OSError as e:
        print(f"  ERROR: Cannot write file: {e}")
        return False

    # Verify round-trip
    try:
        with open(file_path, 'r', encoding=encoding) as f:
            json.load(f)
    except json.JSONDecodeError as e:
        print(f"  ERROR: Written file is invalid JSON: {e}")
        return False

    print(f"  Updated {count} seg-NN reference(s).")
    return True


def main():
    parser = argparse.ArgumentParser(
        description="Increment all seg-<N> references in JSON files by +1."
    )
    parser.add_argument(
        "--dry-run", action="store_true",
        help="Show what would change without modifying files."
    )
    parser.add_argument(
        "--indent", type=int, default=2,
        help="JSON output indentation (default: 2)."
    )
    parser.add_argument(
        "--backup", action="store_true",
        help="Create a .bak copy of each file before modifying."
    )
    args = parser.parse_args()

    script_dir = Path(__file__).resolve().parent
    json_files = sorted(script_dir.glob("*.json"))

    if not json_files:
        print(f"No JSON files found in {script_dir}")
        return 1

    print(f"Found {len(json_files)} JSON file(s) in {script_dir}")
    print(f"Mode: {'DRY-RUN' if args.dry_run else 'LIVE'}")
    print()

    success = 0
    failed = 0
    for jf in json_files:
        if process_file(jf, args.dry_run, args.indent, args.backup):
            success += 1
        else:
            failed += 1

    print()
    print(f"Done: {success} succeeded, {failed} failed.")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(main())