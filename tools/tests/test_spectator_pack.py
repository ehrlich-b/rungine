"""Small, offline pack tests; no engine or claim conversion required."""
import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[2]
SPEC = importlib.util.spec_from_file_location("spectator_pack", ROOT / "tools/spectator_pack.py")
PACK = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(PACK)
FIXTURES = ROOT / "tools/tests/fixtures"
NGN = ROOT / "web/examples/ngn"
GAMES = [(NGN / "ngn-vs-berserk.pgn", FIXTURES / "berserk.json"),
         (NGN / "ngn-vs-black-marlin.pgn", FIXTURES / "black-marlin.json")]
EVIDENCE = {}


class PackTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory(dir=os.environ.get("PACK_TMPDIR"))
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)

    def sidecar(self, name="sidecar", **values):
        path = self.root / (name + ".json")
        path.write_text(json.dumps({"runId": "run-a", "sourceGameId": "1", **values}))
        return path

    def test_authentic_deterministic_pack(self):
        first, second = self.root / "first", self.root / "second"
        manifest = PACK.pack(GAMES, first, NGN / "SOURCES.json")
        # Explicit order and byte-identical repeats do not affect output.
        PACK.pack([GAMES[1], GAMES[0], GAMES[0]], second, NGN / "SOURCES.json")
        files = lambda p: {str(f.relative_to(p)): f.read_bytes() for f in p.rglob('*') if f.is_file()}
        self.assertEqual(files(first), files(second))
        self.assertEqual(len(manifest["games"]), 2)
        for record in manifest["games"]:
            data = (first / record["pgn"]).read_bytes()
            self.assertEqual(record["bytes"], len(data))
            self.assertEqual(record["contentSha256"], hashlib.sha256(data).hexdigest())
            self.assertEqual(record["sourceEvidence"]["pgnSha256"], record["contentSha256"])
        serialized = (first / "manifest.json").read_text()
        for private in ('"originalSource"', "rig:", "/work/", "/home/", '"sourceSHA256"', '"video"'):
            self.assertNotIn(private, serialized)
        EVIDENCE.update({"gameCount": 2, "inputs": [
            {"path": str(p.relative_to(ROOT)), "bytes": len(p.read_bytes()),
             "sha256": hashlib.sha256(p.read_bytes()).hexdigest()} for p, _ in GAMES],
            "output": [{"path": p, "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
                       for p, data in sorted(files(first).items())], "manifest": manifest})

    def test_same_local_id_in_two_runs(self):
        a = self.sidecar("a")
        b = self.sidecar("b", runId="run-b")
        manifest = PACK.pack([(GAMES[0][0], a), (GAMES[0][0], b)], self.root / "pack")
        self.assertEqual([(g["runId"], g["sourceGameId"]) for g in manifest["games"]],
                         [("run-a", "1"), ("run-b", "1")])
        self.assertEqual(len(list((self.root / "pack/pgn").iterdir())), 1)

    def test_annotation_changes_digest_but_preserves_identity(self):
        original = GAMES[0][0]
        annotated = self.root / "annotated.pgn"
        annotated.write_bytes(original.read_bytes().replace(b"1. f3", b"1. f3 {annotation}"))
        sidecar = self.sidecar()
        a = PACK.pack([(original, sidecar)], self.root / "a")["games"][0]
        b = PACK.pack([(annotated, sidecar)], self.root / "b")["games"][0]
        for key in ("runId", "sourceGameId"):
            self.assertEqual(a[key], b[key])
        self.assertNotEqual(a["contentSha256"], b["contentSha256"])
        with self.assertRaisesRegex(ValueError, "conflicting repeated identity"):
            PACK.pack([(original, sidecar), (annotated, sidecar)], self.root / "conflict")
        self.assertFalse((self.root / "conflict").exists())
        with self.assertRaisesRegex(ValueError, "differs from SOURCES"):
            # A listed authentic path with modified bytes must fail verification.
            PACK.source_evidence(original, annotated.read_bytes(), NGN / "SOURCES.json", PACK.read_json(NGN / "SOURCES.json"))

    def test_comment_headers_are_not_game_headers(self):
        original = GAMES[0][0]
        data = original.read_bytes()
        comment = b'{ Analyst quotation:\n[Event "quoted event"]\n[Extra "quoted tag"]\n}\n'
        variants = [
            comment + data,
            data.replace(b"1. f3", b"1. f3 " + comment),
            data.replace(b'[Site', comment + b'[Site'),
            data.replace(b'NGN rating screen, 10+0.1', b'NGN { ; \\"quoted\\" }')
            + b'; [Event "quoted event"] { ignored brace\n',
        ]
        sidecar = self.sidecar()
        baseline = PACK.pack([(original, sidecar)], self.root / "original")["games"][0]
        for index, annotated in enumerate(variants):
            with self.subTest(index=index):
                path = self.root / "annotated.pgn"
                path.write_bytes(annotated)
                output = self.root / f"pack-{index}"
                record = PACK.pack([(path, sidecar)], output)["games"][0]
                self.assertEqual((record["runId"], record["sourceGameId"]),
                                 (baseline["runId"], baseline["sourceGameId"]))
                self.assertNotEqual(record["contentSha256"], baseline["contentSha256"])
                self.assertEqual(record["contentSha256"], hashlib.sha256(annotated).hexdigest())
                self.assertEqual((output / record["pgn"]).read_bytes(), annotated)
                # A real header after movetext must still fail, even after comments.
                path.write_bytes(annotated + b'\n[Extra "second game"]\n1. e4 *\n')
                with self.assertRaisesRegex(ValueError, "header after movetext"):
                    PACK.pack([(path, sidecar)], self.root / f"bad-{index}")

    def test_unknown_provenance_and_metadata_conflict(self):
        sidecar = self.sidecar(source="/private/ignored", provenance={"source": "/private/ignored"})
        record = PACK.pack([(GAMES[0][0], sidecar)], self.root / "pack")["games"][0]
        self.assertIsNone(record["sourceEvidence"])
        self.assertIsNone(record["provenance"]["sourceId"])
        for side in ("white", "black"):
            self.assertEqual(record["provenance"][side], dict.fromkeys(("name", "version", "binarySha256", "netSha256")))
        changed = self.sidecar("changed", provenance={"sourceId": "known-publisher"})
        with self.assertRaisesRegex(ValueError, "conflicting repeated identity"):
            PACK.pack([(GAMES[0][0], sidecar), (GAMES[0][0], changed)], self.root / "conflict")

    def test_strength_is_optional_identity_never_moves(self):
        strength = FIXTURES / "strength.json"
        sidecar = self.sidecar()
        record = PACK.pack([(GAMES[0][0], sidecar)], self.root / "pack", strength_path=strength)["games"][0]
        self.assertEqual(record["provenance"]["white"]["name"], "NGN")
        self.assertIsNone(record["provenance"]["white"]["binarySha256"])
        self.assertNotIn("rating", json.dumps(record))
        self.assertNotIn("private", json.dumps(record))
        with self.assertRaisesRegex(ValueError, "not a PGN move source"):
            PACK.pack([(strength, sidecar)], self.root / "bad")
        known = self.sidecar("known", provenance={"white": {"binarySha256": "a" * 64, "netSha256": "b" * 64}})
        identity = PACK.pack([(GAMES[0][0], known)], self.root / "known")["games"][0]["provenance"]["white"]
        self.assertEqual(identity["binarySha256"], "a" * 64)
        self.assertEqual(identity["netSha256"], "b" * 64)

    def test_missing_pgn_fails_clearly_at_cli(self):
        output = self.root / "missing-pack"
        result = subprocess.run([sys.executable, str(ROOT / "tools/spectator_pack.py"), "--game",
                                 str(self.root / "absent.pgn"), str(GAMES[0][1]), "--output", str(output)],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 1)
        self.assertIn("missing PGN", result.stderr)
        self.assertNotIn("Traceback", result.stderr)
        self.assertFalse(output.exists())

    def test_cli_accepts_existing_pgn_output_and_refuses_existing_directory(self):
        output = self.root / "pack"
        command = [sys.executable, str(ROOT / "tools/spectator_pack.py"), "--game", *map(str, GAMES[0]),
                   "--sources", str(NGN / "SOURCES.json"), "--output", str(output)]
        result = subprocess.run(command, capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stderr)
        before = (output / "manifest.json").read_bytes()
        result = subprocess.run(command, capture_output=True, text=True)
        self.assertEqual(result.returncode, 1)
        self.assertIn("must be new", result.stderr)
        self.assertEqual((output / "manifest.json").read_bytes(), before)

    def test_invalid_inputs(self):
        for field, value in (("runId", ""), ("sourceGameId", None), ("runId", "x" * 129)):
            with self.subTest(field=field, value=value), self.assertRaises(ValueError):
                PACK.pack([(GAMES[0][0], self.sidecar(**{field: value}))], self.root / "bad")
        for data in (b'{}', b'not pgn', GAMES[0][0].read_bytes() * 2, b'\xff', b'x' * (PACK.MAX_PGN_BYTES + 1)):
            path = self.root / "bad.pgn"
            path.write_bytes(data)
            with self.subTest(data=data[:15]), self.assertRaises(ValueError):
                PACK.pack([(path, GAMES[0][1])], self.root / "bad")
        with self.assertRaisesRegex(ValueError, "SHA-256"):
            PACK.pack([(GAMES[0][0], self.sidecar(provenance={"black": {"netSha256": "invalid"}}))], self.root / "bad")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--evidence", type=Path)
    args = parser.parse_args()
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(PackTests))
    if result.wasSuccessful() and args.evidence:
        args.evidence.write_text(json.dumps({"version": 1, "testsRun": result.testsRun, **EVIDENCE}, sort_keys=True, indent=2) + "\n")
    sys.exit(0 if result.wasSuccessful() else 1)
