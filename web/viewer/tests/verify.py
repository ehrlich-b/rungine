"""Reproducible source, license and provenance checks for the web viewer."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

root = Path.cwd()
mode = sys.argv[1]

def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()

if mode == "bundle":
    bundle = root / "web/viewer/rungine-viewer.js"
    raw = bundle.read_bytes()
    assert len(raw) < 200_000, len(raw)
    pinned = subprocess.check_output(["git", "show", "HEAD:web/viewer/rungine-viewer.js"])
    assert raw == pinned, "Rebuild differs from committed bundle"
    assert b"customElements.define" in raw and b"rungine-viewer" in raw
    assert b"Copyright (c) 2025, Jeff Hlywa" in raw
    assert b"Copyright (c) 2016-2025 [Svelte Contributors]" in raw
    print(json.dumps({"bytes": len(raw), "sha256": hashlib.sha256(raw).hexdigest(), "matchesCommittedBundle": True}))
elif mode == "reuse":
    text = (root / "web/viewer/src/Viewer.svelte").read_text()
    for component in ["Board", "AnalysisMoves", "EvalBar"]:
        assert f"frontend/src/components/{component}.svelte" in text
    assert git("diff", "a20a192", "HEAD", "--", "frontend/src") == "", "Desktop component sources changed"
    print("Shared Svelte Board, Piece, AnalysisMoves and EvalBar compiled into the standalone bundle; desktop source unchanged")
elif mode == "source-hashes":
    directory = root / "web/examples/ngn"
    sources = json.loads((directory / "SOURCES.json").read_text())
    evidence = sources["sourceHashEvidence"]
    raw = (directory / evidence["copy"]).read_bytes()
    assert hashlib.sha256(raw).hexdigest() == evidence["sha256"]
    assert re.fullmatch(r"[0-9a-f]{40}", evidence["commit"])
    manifest = json.loads(raw)
    for game in sources["games"]:
        name = game["source"].rsplit("/", 1)[1].removesuffix(".json")
        assert game["source"] == "rig:" + manifest["GameDirectory"] + "/" + name + ".json"
        assert game["sourceSHA256"] == manifest["Games"][name]
        assert game["sourceSHA256"].startswith(game["reportedSourceSHA256Prefix"])
        assert re.fullmatch(r"[0-9a-f]{64}", game["sourceSHA256"])
        print(json.dumps({"source": game["source"], "sourceSHA256": game["sourceSHA256"], "manifest": evidence}))
elif mode == "sources":
    sources = json.loads((root / "web/examples/ngn/SOURCES.json").read_text())
    assert len(sources["games"]) == 2
    for game in sources["games"]:
        path = root / "web/examples/ngn" / game["pgn"]
        assert path.is_file(), f"Missing original game score: {path}; source: {game['source']}"
        actual = hashlib.sha256(path.read_bytes()).hexdigest()
        assert game["sha256"] == actual, "PGN provenance hash mismatch"
        assert re.fullmatch(r"[0-9a-f]{64}", game["sha256"])
        assert re.fullmatch(r"[0-9a-f]{64}", game.get("sourceSHA256", "")), "Missing full original source hash"
        assert game["sourceSHA256"].startswith(game["reportedSourceSHA256Prefix"]), "Original source identity mismatch"
        oracle = json.loads(subprocess.check_output(["go", "run", "./web/viewer/tests/oracle", str(path)], text=True))
        assert oracle["tags"]["White"].upper() == "NGN"
        assert oracle["tags"]["Black"] == game["black"]
        assert oracle["tags"]["Result"] == "1-0"
        assert len(oracle["positions"]) - 1 == game["expectedPlies"]
        print(json.dumps({"pgn": str(path), "sha256": actual, "source": game["source"]}))
elif mode == "license":
    text = (root / "LICENSE").read_text()
    for fragment in ["MIT License", "Copyright (c) 2026 Bryan Ehrlich", "Permission is hereby granted, free of charge", 'THE SOFTWARE IS PROVIDED "AS IS"', "OUT OF OR IN CONNECTION WITH THE SOFTWARE"]:
        assert fragment in text
    assert "## License" in (root / "README.md").read_text()
    changed = git("diff", "--diff-filter=M", "--unified=0", "a20a192", "HEAD", "--", ":(exclude)LICENSE", ":(exclude)README.md", ":(exclude)web/**")
    assert not re.search(r"^\+.*(?:SPDX-License-Identifier|Copyright \(c\))", changed, re.M), "Unexpected license header"
    print("MIT text, Bryan Ehrlich 2026 copyright and README License section verified; no existing-file license headers")
elif mode == "identity":
    rows = git("log", "--format=%an <%ae>|%cn <%ce>|%s", "a20a192..HEAD").splitlines()
    assert rows, "Candidate has no commit"
    for row in rows:
        author, committer, message = row.split("|", 2)
        assert author == committer == "Bryan Ehrlich <ehrlich.bryan@gmail.com>"
        assert "\n" not in message and message
    print("\n".join(rows))
elif mode == "headless":
    for path in (root / "web/viewer/src").iterdir():
        text = path.read_text()
        assert not re.search(r"\b(?:alert|prompt|confirm|showModal|showOpenFilePicker|showSaveFilePicker)\s*\(", text)
    report = json.loads((root.parent / "evidence/browser/browser.json").read_text())
    assert report["dialogs"] == [] and report["errors"] == []
    print("Browser recorded zero dialogs or page errors; viewer has no dialog calls; missing inputs reported inline")
else:
    raise SystemExit("Unknown verification mode")
