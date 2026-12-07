#!/usr/bin/env python3
"""Sinkronisasi data staff dari tab 'Recap' pada Google Sheet 'Pemadanan static' via gsheets CLI."""
import json
import re
import shutil
import subprocess
from pathlib import Path

SPREADSHEET_ID = "1_lvhYAt2RozrhqMWCzFVvm8bCPm4yunnYcie4nM55U4"
ROOT_DIR = Path(__file__).resolve().parent.parent
OUT_FILE = ROOT_DIR / "data" / "participants.json"


def find_gsheets():
    return "gsheets"


def clean(val):
    if val is None:
        return ""
    s = str(val).strip()
    if s in ("0", "Empty", "empty"):
        return ""
    return s


def normalize_row(row):
    get = lambda idx: str(row[idx]).strip() if idx < len(row) and row[idx] is not None else ""
    nama = get(2)
    if not nama or nama == "0" or nama.lower() == "empty":
        return None
    return {
        "no": clean(get(0)),
        "store": clean(get(1)),
        "nama": nama,
        "nik": clean(get(3)),
        "workExperience": clean(get(4)),
        "seedEmail": clean(get(5)),
        "positions": clean(get(6)),
        "rh": clean(get(7)),
        "am": clean(get(8)),
        "typeStore": clean(get(9)),
        "trainerHo": clean(get(10)),
        "subRegion": clean(get(11)),
        "region": clean(get(12)),
        "source": "Recap",
    }


def main():
    gsheets_bin = find_gsheets()
    proc = subprocess.run(
        [gsheets_bin, "readonly", "read", SPREADSHEET_ID, "Recap!A:M", "--json"],
        capture_output=True,
        text=True,
        check=True,
    )
    rows = json.loads(proc.stdout)

    merged = []
    seen = set()
    for row in rows[1:]:
        rec = normalize_row(row)
        if not rec:
            continue
        key = (rec["nik"] if rec["nik"] else rec["store"].lower(), rec["nama"].lower())
        if key in seen:
            continue
        seen.add(key)
        rec["id"] = f"{rec['nik'] or 'NONIK'}_{len(merged) + 1}"
        merged.append(rec)

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_FILE, "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)

    print(f"Berhasil sinkronisasi {len(merged)} data staff dari tab Recap.")


if __name__ == "__main__":
    main()
