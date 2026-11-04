# claim2pgn

Run `go run ./tools/claim2pgn INPUT_GAMES OUTPUT_DIR` on the directory containing NGN-CLAIM-4 game JSON files and summary.json. It writes a PGN and a JSON index in deterministic filename order. Clock and elapsed-time annotations are seconds with millisecond precision. Evaluations are taken from the last scored UCI info line between the move's go and bestmove events and converted to White's perspective. Opening moves have no clock or evaluation because the records provide none for them.
