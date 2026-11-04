"""Exercise restoration when only portable evidence parts are available."""
import hashlib
from pathlib import Path
import tempfile
import unittest

from restore_pgn import restore


class RestorePGNTest(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(__file__).resolve().parents[3] / 'tmp'
        self.tmp.mkdir(exist_ok=True)

    def test_parts_restore_exact_archive(self):
        with tempfile.TemporaryDirectory(dir=self.tmp) as folder:
            root = Path(folder)
            chunks = [b'first compressed bytes', b'last compressed bytes']
            inputs = {'aa.pgn.gz': hashlib.sha256(b''.join(chunks)).hexdigest()}
            for i, chunk in enumerate(chunks):
                name = f'aa.pgn.gz.part-{i:03d}'
                (root/name).write_bytes(chunk)
                inputs[name] = hashlib.sha256(chunk).hexdigest()
            self.assertEqual(restore(root, inputs).read_bytes(), b''.join(chunks))
            self.assertEqual(restore(root, inputs).read_bytes(), b''.join(chunks))

    def test_corrupt_or_missing_parts_do_not_publish_archive(self):
        for content in [None, b'corrupt']:
            with self.subTest(content=content), tempfile.TemporaryDirectory(dir=self.tmp) as folder:
                root = Path(folder)
                inputs = {'aa.pgn.gz': hashlib.sha256(b'original').hexdigest(),
                          'aa.pgn.gz.part-000': hashlib.sha256(b'original').hexdigest()}
                if content is not None:
                    (root/'aa.pgn.gz.part-000').write_bytes(content)
                with self.assertRaises((FileNotFoundError, ValueError)):
                    restore(root, inputs)
                self.assertFalse((root/'aa.pgn.gz').exists())

    def test_wrong_assembly_hash_is_rejected(self):
        with tempfile.TemporaryDirectory(dir=self.tmp) as folder:
            root = Path(folder)
            (root/'aa.pgn.gz.part-000').write_bytes(b'first')
            inputs = {'aa.pgn.gz': hashlib.sha256(b'different').hexdigest(),
                      'aa.pgn.gz.part-000': hashlib.sha256(b'first').hexdigest()}
            with self.assertRaisesRegex(ValueError, 'Restored PGN hash mismatch'):
                restore(root, inputs)
            self.assertFalse((root/'aa.pgn.gz').exists())


if __name__ == '__main__':
    unittest.main()
