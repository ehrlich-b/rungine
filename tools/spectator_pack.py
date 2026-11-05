#!/usr/bin/env python3
"""Package explicit single-game PGNs without converting engine records."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import sys

MAX_PGN_BYTES = 192 * 1024
HASH = re.compile(r"[0-9a-f]{64}\Z")
TAG = re.compile(r'^\s*\[([A-Za-z0-9_]+)\s+"(?:[^"\\]|\\.)*"\]\s*$', re.MULTILINE)
PGN_TEXT = re.compile(r'"(?:[^"\\]|\\.)*"|\{[^}]*\}|;[^\r\n]*')


def without_comments(text):
    def mask(match):
        value = match[0]
        # Quoted tag values may themselves contain comment delimiters.
        if value.startswith('"'):
            return value
        return re.sub(r'[^\r\n]', ' ', value)

    return PGN_TEXT.sub(mask, text)


def object_value(value, field):
    if not isinstance(value, dict):
        raise ValueError(f"{field} must be an object")
    return value


def read_json(path):
    return object_value(json.loads(Path(path).read_text(encoding="utf-8")), "JSON")


def identifier(value, field):
    if (not isinstance(value, str) or not 1 <= len(value) <= 128
            or any(ord(c) < 32 or ord(c) == 127 for c in value)):
        raise ValueError(f"{field} must be a nonempty identifier of at most 128 characters")
    return value


def digest(value, field):
    if not isinstance(value, str) or not HASH.fullmatch(value):
        raise ValueError(f"{field} must be a lowercase SHA-256")
    return value


def engine(value):
    v = object_value(value, "engine identity")
    name = v.get("name")
    if name is not None and (not isinstance(name, str) or len(name.encode("utf-8")) > 256):
        raise ValueError("engine name must be at most 256 UTF-8 bytes")
    return {
        "name": name,
        "version": None if v.get("version") is None else identifier(v["version"], "version"),
        "binarySha256": None if v.get("binarySha256") is None else digest(v["binarySha256"], "binarySha256"),
        "netSha256": None if v.get("netSha256") is None else digest(v["netSha256"], "netSha256"),
    }


def provenance(sidecar, strength):
    # Portable strength data is consulted only through this explicit allowlist.
    merged = dict(strength)
    merged.update(object_value(sidecar.get("provenance", {}), "provenance"))
    source = merged.get("sourceId")
    return {"kind": "inline", "sourceId": None if source is None else identifier(source, "sourceId"),
            "white": engine(merged.get("white", {})), "black": engine(merged.get("black", {}))}


def pgn_bytes(path):
    path = Path(path)
    if not path.is_file():
        raise ValueError(f"missing PGN: {path}")
    data = path.read_bytes()
    if len(data) > MAX_PGN_BYTES:
        raise ValueError("PGN exceeds 192 KiB")
    text = data.decode("utf-8")
    if text.lstrip().startswith(("{", "[\"")) or path.suffix.lower() == ".json":
        raise ValueError("JSON/portable strength is not a PGN move source; supply PGN output")
    structure = without_comments(text)
    tags = list(TAG.finditer(structure))
    if not tags or structure[:tags[0].start()].strip():
        raise ValueError("expected a single PGN with headers and movetext")
    names = [m[1] for m in tags]
    if len(names) != len(set(names)):
        raise ValueError("expected one game per PGN; repeated headers")
    # Headers must form one block. Do not parse, normalize or adjudicate chess.
    end = 0
    for tag in tags:
        if structure[end:tag.start()].strip():
            raise ValueError("expected one game per PGN; header after movetext")
        end = tag.end()
    body = structure[end:]
    if not re.search(r'(?:^|\s)(?:1-0|0-1|1/2-1/2|\*)\s*\Z', body):
        raise ValueError("PGN movetext must end in a result marker")
    return data


def source_evidence(path, data, sources_path, sources):
    if sources is None:
        return None
    entries = sources.get("games")
    if not isinstance(entries, list):
        raise ValueError("SOURCES.games must be an array")
    matches = [g for g in entries if isinstance(g, dict) and isinstance(g.get("pgn"), str)
               and (Path(sources_path).parent / g["pgn"]).resolve() == Path(path).resolve()]
    if len(matches) != 1:
        raise ValueError("PGN must match exactly one SOURCES entry")
    entry = matches[0]
    sha = hashlib.sha256(data).hexdigest()
    if digest(entry.get("sha256"), "SOURCES.sha256") != sha:
        raise ValueError("PGN hash differs from SOURCES.sha256")
    # Never publish source paths, URLs, free-form notes, or inferred identities.
    return {"pgnSha256": sha,
            "originalSourceSha256": digest(entry.get("originalSourceSHA256"), "originalSourceSHA256")}


def pack(games, output, sources_path=None, strength_path=None):
    output = Path(output)
    if output.exists():
        raise ValueError("output directory must be new")
    sources = read_json(sources_path) if sources_path else None
    strength = object_value(read_json(strength_path).get("identities", {}), "identities") if strength_path else {}
    records, contents = {}, {}
    for pgn_path, sidecar_path in games:
        sidecar = read_json(sidecar_path)
        run_id = identifier(sidecar.get("runId"), "runId")
        game_id = identifier(sidecar.get("sourceGameId"), "sourceGameId")
        data = pgn_bytes(pgn_path)
        sha = hashlib.sha256(data).hexdigest()
        record = {"runId": run_id, "sourceGameId": game_id, "contentSha256": sha,
                  "pgn": f"pgn/{sha}.pgn", "bytes": len(data),
                  "provenance": provenance(sidecar, strength),
                  "sourceEvidence": source_evidence(pgn_path, data, sources_path, sources)}
        key = (run_id, game_id)
        if key in records and records[key] != record:
            raise ValueError(f"conflicting repeated identity: {run_id!r}, {game_id!r}")
        records[key] = record
        contents[sha] = data
    if not records:
        raise ValueError("at least one explicit PGN/sidecar pair is required")
    manifest = {"version": 1, "games": [records[k] for k in sorted(records)]}
    encoded = (json.dumps(manifest, ensure_ascii=False, sort_keys=True, indent=2) + "\n").encode("utf-8")
    # Validate every input before creating output; never overwrite existing packs.
    output.mkdir(parents=True, exist_ok=False)
    (output / "pgn").mkdir()
    for sha, data in sorted(contents.items()):
        (output / "pgn" / f"{sha}.pgn").write_bytes(data)
    (output / "manifest.json").write_bytes(encoded)
    return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--game", nargs=2, action="append", required=True, metavar=("PGN", "SIDECAR"))
    parser.add_argument("--output", required=True)
    parser.add_argument("--sources", help="optional SOURCES.json; verify selected PGN hashes")
    parser.add_argument("--strength-identities", help="optional portable JSON identities only, never moves")
    args = parser.parse_args()
    try:
        pack(args.game, args.output, args.sources, args.strength_identities)
    except (OSError, ValueError) as exc:
        print(f"spectator_pack: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
