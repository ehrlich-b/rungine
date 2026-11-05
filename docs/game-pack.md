# Replay game packs

`tools/spectator_pack.py` uses only the Python standard library. It packages an
explicit list of single-game UTF-8 PGNs and JSON identity sidecars. It runs no
engines, discovers no files, follows no URLs, and converts no engine records.

From the repository root, using a destination that does not yet exist:

```sh
python3 tools/spectator_pack.py \
  --game web/examples/ngn/ngn-vs-berserk.pgn tools/tests/fixtures/berserk.json \
  --game web/examples/ngn/ngn-vs-black-marlin.pgn tools/tests/fixtures/black-marlin.json \
  --sources web/examples/ngn/SOURCES.json \
  --output /path/to/new-pack
```

Repeat `--game PGN SIDECAR` for each game. Inputs must already be PGNs, including
PGNs produced by an existing `claim2pgn` invocation. This adapter independently
implements packaging; it contains no ngn GPL conversion implementation and does
not interpret NGN-CLAIM-4, recreate its conversion, or need the 320-game corpus.
The two committed PGNs above are authentic video-render inputs, not newly
converted claims. `--sources` checks each selected file against its matching
`SOURCES.json` entry and SHA-256. Only the PGN and original source digests are
published as `sourceEvidence`; local paths, video paths and notes are discarded.
These are recorded source claims, not independent authentication.

A minimal sidecar is:

```json
{"runId":"publisher-persistent-run-id","sourceGameId":"local-game-1"}
```

The sample sidecars assign stable publisher IDs explicitly. They do not claim
that filenames or the source manifest established these IDs. Publishers must
coordinate persistent run namespaces and never reuse a game ID for a different
game. The key is **(runId, sourceGameId)**, independent of PGN bytes. Annotation
changes retain that identity in a newly generated pack but change its digest.
Within one invocation, identical repeated records collapse; a repeated identity
with different content or public metadata is an error. Different runs may use
the same local game ID. Identical bytes across games share one content file.

Optional sidecar `provenance` accepts `sourceId` and `white`/`black` objects with
`name`, `version`, `binarySha256`, and `netSha256`. Every omitted identity value
is explicit `null`; display names and PGN headers establish no binary, net,
version or source identity. Unknown JSON fields are ignored. Known hashes must
be 64 lowercase hex characters. IDs and versions are nonempty, at most 128
characters, without ASCII control characters; names are at most 256 UTF-8 bytes.

`--strength-identities portable.json` optionally reads only the top-level
`identities` object with the same provenance keys. Other portable strength data,
including ratings, paths and moves, is ignored. If its schema differs, supply
an explicit sidecar instead of guessing. Sidecar provenance keys override the
portable values (a supplied side's object replaces that whole side). Missing
`identities` means unknown identity. Portable JSON is always rejected as a PGN
move source, even if it contains a field called `moves` or `pgn`.

The output contains `manifest.json` (`version: 1`, sorted `games`) and
`pgn/<sha256>.pgn`. Each record has `runId`, `sourceGameId`, `contentSha256`,
`pgn` (a relative content path), `bytes`, `provenance` (`kind: "inline"`) and
`sourceEvidence` (null unless checked). The hash and byte count cover exactly
the input bytes, including whitespace and line endings. No normalization,
absolute input paths, timestamps or filesystem iteration order enter output.
All inputs are validated before creating output; existing destinations fail
without overwrite. Output write failures may leave a partial new directory;
choose another new destination after resolving the failure.

The PGN preflight requires a header block and trailing result marker, rejects
multiple header blocks and caps each file at 192 KiB. Brace and semicolon comments
are ignored during preflight, including quoted headers, while their original
bytes remain in the packaged content. It does not validate chess
legality or qualify engine strength. Consumers still use their PGN parser. A
byte hash proves integrity only, not source trust, rating or chess qualification.

To adapt a record to [GameEnvelope v1](embed-v1.md), use `sourceGameId` as
`gameId`, load the relative PGN as UTF-8 and verify `contentSha256`. Preserve
`runId`; supply persisted epoch/revision and lifecycle/result separately. The
pack does not infer a final result or ordering counter. Envelope v1 uses the
same provenance fields except `netSha256`, which is pack metadata and an ignored
extension for its decoder. Unknown identities remain null throughout.

Focused verification (two authentic games, no engine execution):

```sh
python3 tools/tests/test_spectator_pack.py
```

Optional `--evidence /path/to/pack.json` writes measured input/output hashes and
byte counts after the tests pass. `PACK_TMPDIR` selects the temporary directory
parent. The fixture suite tests deterministic bytes, run-scoped IDs, annotation
changes, duplicate conflicts, unknown provenance, strength isolation, missing
PGNs, existing destinations and malformed input.
