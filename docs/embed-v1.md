# Rungine GameEnvelope v1

`web/embed/protocol.ts` defines a transport-independent, full snapshot for both
inline PGN replay and live games on independent static hosts. It adds no runner
feed fields and does not change `rungine-viewer`, its names, or its PGN parser.
The same decoder accepts either producer's serialized JSON. It is synchronous,
pure, dependency-free and throws on invalid input. It returns a fresh allowlist
of fields; unknown fields at any level are discarded. Text is data, never code,
HTML, a URL to fetch, or a command. Consumers render names as text and pass PGN
only to the existing PGN parser.

```json
{
  "version": 1,
  "runId": "match-2026-11-05",
  "gameId": "1",
  "epoch": 0,
  "revision": 1,
  "state": "interrupted",
  "result": null,
  "pgn": "",
  "contentSha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "provenance": {
    "kind": "inline",
    "sourceId": null,
    "white": { "name": null, "version": null, "binarySha256": null },
    "black": { "name": null, "version": null, "binarySha256": null }
  },
  "score": null
}
```

The checked examples in `web/embed/tests/fixtures/` cover all four states and a
parent live snapshot. The PGNs are small synthetic inputs, not engine runs.

## Identity, ordering and lifecycle

`version` must be the number `1`; unknown major versions are rejected. `runId`
identifies a publisher's tournament/run and must persist across page reloads.
`gameId` identifies a game within that run and must never be reused for a
different game. Independent publishers must coordinate namespaces (for example,
a persistent UUID for each run); an engine name, filename or timestamp alone
does not establish global identity. Inline replay also needs host-assigned IDs.

`epoch` and `revision` are nonnegative safe integers. For a given `(runId, gameId)`,
compare `(epoch, revision)` lexicographically. Revision increases for every
published change, including state, score, identity and PGN changes. A correction
or producer restart that cannot preserve the counter increments a persisted
epoch, then restarts revision at zero. An equal pair is idempotent only if the
entire snapshot agrees; equal counters with different data are a producer error.
Consumers discard older pairs. PGN hashes alone cannot detect metadata changes.
The decoder is stateless: ordering and cross-snapshot transition checks belong
to the host. Neither counter comes from move count or `updatedAt`.

Every message replaces the whole prior snapshot; it is never a PGN append or a
move delta. Normal transitions are scheduled → running → finished/interrupted;
startup failure can go directly to interrupted. Terminal states are sticky
within an epoch; correcting them needs a new epoch. Scheduled normally has an
empty PGN; running may contain an incomplete prefix; interrupted may preserve a
prefix or be empty. Only `finished` has `result`, exactly `1-0`, `0-1` or
`1/2-1/2`. All other states use `null` (omission decodes as null); `*` is a PGN or
parent-feed ongoing marker, not an envelope final result. No outcome is inferred
from an interruption. PGN headers and movetext are not parsed or rewritten by
the decoder; publishers must make them agree with the declared lifecycle and
result, and viewers still validate PGN using the existing parser.

## Provenance, scores and limits

`provenance.kind` is `inline` or `runner-live-feed`. `sourceId` is a persistent
publisher-assigned source identifier, or explicit `null` when unknown. Each
side's `name`, `version` and `binarySha256` must be present, using `null` for
unknown values. Display names are claims, not established engine identities.
Never derive an engine version or executable hash from its display name.

`score` is optional; missing or null means unknown, never zero. A known score
is `{unit: "cp" | "mate", value: integer, pov: "white", bound: "exact" | "lower" |
"upper"}`. Positive cp favors White; negative cp favors Black. Positive mate
means White delivers mate in that many moves; negative mate means Black does.
Mate zero is omitted because its sign does not identify a winner without board
context. Values must be safe integers. The score describes the last recorded
move's engine analysis, not necessarily a fresh search of the displayed board.
PGN evaluation annotations already use White's perspective and stay untouched.

Serialized JSON, including ignored fields and whitespace, is limited to 256 KiB
of UTF-8; PGN is limited to 192 KiB of UTF-8. IDs (`runId`, `gameId`, `sourceId`)
and known engine versions are nonempty, at most 128 Unicode code points, with
no control characters. Engine display names are at most 256 UTF-8 bytes.
All hashes must be 64 lowercase hexadecimal characters. A transport should
also cap the response body before materializing its string. No truncation is
performed: too-large inputs fail, even when the parent feed permits them.

`contentSha256` hashes exactly `TextEncoder().encode(pgn)`, with no newline,
header or Unicode normalization. The decoder checks hash syntax, not the
digest itself. Before accepting integrity, the host must calculate SHA-256
over those bytes (for example with browser `crypto.subtle.digest`) and compare
the lowercase hex digest. `adaptLiveSnapshot` requires that calculated digest
in its context. A byte hash proves integrity only, not a trusted source, engine
identity, rating, strength, or chess qualification. Authenticating publishers
requires a separate trust mechanism.

## Parent feed adapter

The adapter targets passed parent
`fdf48d2d9ec9609fc1b6c1a7441c37b7670741e6`. `adaptLiveSnapshot(serialized,
context)` consumes a parent `game-<id>.json`, not an index summary, and returns
the same validated GameEnvelope used by inline replay. Its input is capped at
the parent's 2 MiB limit; the output must satisfy the smaller envelope limits.

| Parent/context | Envelope mapping |
| --- | --- |
| Host context `runId`, `epoch`, `revision`, `sourceId` | Persistent identity, ordering and provenance; the parent has none of these |
| `id` (positive safe integer) | `gameId = String(id)`, scoped by runId |
| `running`, `result: "*"` | `running`, `result: null` |
| `finished`, final result | `finished`, same final result |
| `error`, or `finished` with `result: "*"` | `interrupted`, `result: null`, even if an error snapshot carries a result |
| `pgn` and host-calculated PGN SHA-256 | Exact PGN string and `contentSha256` |
| `white`, `black` | Identity display names; empty becomes null; versions and binary hashes stay null |
| Last `moves[].Info.Score`, `HasInfo`, `Side` | Known cp/mate to typed White score; multiply Black's values by -1 and exchange lower/upper bounds |
| No move, `HasInfo: false`, missing/empty Score, or mate zero | `score: null` |
| `fen`, clocks, `updatedAt`, `error`, remaining move fields | No mapping in v1; parent fields remain unchanged |

In particular, MoveRecord uses Go's capitalized `Info`, `Score`, `Side`,
`HasInfo`, `Centipawns`, `Mate`, `LowerBound`, `UpperBound`. The adapter never
reinterprets the lowercase index `lastMove` as a full game or derives a revision
from its timestamp. There is no scheduled parent entry; inline publishers may
emit scheduled. It rejects unknown parent states and malformed known score
fields instead of guessing. Transport and integrity checks run before rendering.

## Focused verification

After the existing frontend dependencies are available, run from repository root:

```sh
node --test web/embed/tests/protocol.test.mjs
```

The test compiles the standalone TypeScript with the existing frontend compiler
and runs Node's test runner, without engines or browsers. Set `CONTRACT_TMPDIR`
to choose where temporary emitted modules go. The fixture suite should complete
within 30 seconds. No frontend package or lockfile changes are needed.
