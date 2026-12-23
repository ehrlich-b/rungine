package tournament

import (
	"bufio"
	"fmt"
	"io"
	"strconv"
	"strings"

	notchess "github.com/notnil/chess"

	gamechess "rungine/internal/chess"
	"rungine/internal/pgn"
)

// LoadOpeningsFromPGN reads a stream of PGN games from r and returns
// one Opening per game whose mainline is at least samplePly half-moves
// long. The opening's StartMoves contains the first samplePly moves in
// UCI form so the arbiter can apply them with PushUCI.
//
// Games shorter than samplePly are skipped silently (typical
// tournament books contain a few short games which are uninteresting
// as openings). samplePly counts in plies, not full moves: 16 plies =
// 8 moves by each side.
//
// The returned slice is in PGN file order. Tag values White/Black are
// not used. Opening (or Event as a fallback), ECO and Variation are
// retained to label the output PGN.
func LoadOpeningsFromPGN(r io.Reader, samplePly int) ([]Opening, error) {
	if samplePly < 1 {
		return nil, fmt.Errorf("openings: samplePly must be >= 1, got %d", samplePly)
	}

	var openings []Opening
	parser := pgn.NewParser(r)
	for {
		game, err := parser.ParseGame()
		if err == io.EOF {
			break
		}
		if err != nil {
			return openings, fmt.Errorf("openings: parse PGN: %w", err)
		}
		if game == nil {
			break
		}
		// Parser returns an empty Game at end of stream; detect and stop.
		if len(game.Tags) == 0 && (game.Moves == nil || game.Moves.Next == nil) {
			break
		}

		pos := notchess.StartingPosition()
		if fen := game.Tags["FEN"]; fen != "" {
			if err := validateOpeningPosition(fen); err != nil {
				return nil, fmt.Errorf("openings: line %d FEN: %w", game.TagLines["FEN"], err)
			}
			pos = &notchess.Position{}
			if err := pos.UnmarshalText([]byte(fen)); err != nil {
				return nil, fmt.Errorf("openings: line %d FEN: %w", game.TagLines["FEN"], err)
			}
		}
		replay := gamechess.NewGame()
		if fen := game.Tags["FEN"]; fen != "" {
			g, err := gamechess.FromFEN(fen)
			if err != nil {
				return nil, fmt.Errorf("openings: line %d FEN %q: %w", game.TagLines["FEN"], fen, err)
			}
			replay = g
		}
		// Validate the whole line, including moves beyond the sampled prefix.
		// Book validation checks legal moves without claiming optional draws.
		var uciMoves []string
		for node := game.Moves.Next; node != nil; node = node.Next {
			move, err := (notchess.AlgebraicNotation{}).Decode(pos, node.Move)
			if err != nil {
				return nil, fmt.Errorf("openings: line %d: %w", node.Line, err)
			}
			uci := (notchess.UCINotation{}).Encode(pos, move)
			if err := replay.PushUCIWithoutDrawClaim(uci); err != nil {
				return nil, fmt.Errorf("openings: line %d: %w", node.Line, err)
			}
			if len(uciMoves) < samplePly {
				uciMoves = append(uciMoves, uci)
			}
			pos = pos.Update(move)
		}
		if len(uciMoves) < samplePly {
			continue
		}

		name := game.Tags["Opening"]
		if name == "" {
			name = game.Tags["Event"]
		}
		openings = append(openings, Opening{Name: name, ECO: game.Tags["ECO"], Variation: game.Tags["Variation"], StartFEN: game.Tags["FEN"], StartMoves: uciMoves})
	}
	return openings, nil
}

// LoadOpeningsFromEPD reads one position per nonblank, non-comment line.
// The four EPD position fields are required; id, hmvc and fmvn operations
// supply the label and optional FEN counters. Other EPD operations are metadata.
func LoadOpeningsFromEPD(r io.Reader) ([]Opening, error) {
	scanner := bufio.NewScanner(r)
	scanner.Buffer(make([]byte, 4096), 1024*1024)
	var openings []Opening
	line := 0
	for scanner.Scan() {
		line++
		text := strings.TrimSpace(scanner.Text())
		if text == "" || strings.HasPrefix(text, "#") {
			continue
		}
		o, err := parseEPD(text)
		if err != nil {
			return nil, fmt.Errorf("openings: line %d: %w", line, err)
		}
		openings = append(openings, o)
	}
	if err := scanner.Err(); err != nil {
		return nil, fmt.Errorf("openings: line %d: %w", line+1, err)
	}
	return openings, nil
}

func parseEPD(text string) (Opening, error) {
	var fields []string
	for range 4 {
		text = strings.TrimSpace(text)
		i := strings.IndexAny(text, " \t")
		if i < 0 {
			fields = append(fields, text)
			text = ""
		} else {
			fields = append(fields, text[:i])
			text = text[i:]
		}
	}
	half, full := "0", "1"
	o := Opening{}
	// Split operations outside quoted strings (ids may contain semicolons).
	var ops []string
	start, quoted, escaped := 0, false, false
	for i, r := range text {
		if escaped {
			escaped = false
			continue
		}
		if r == '\\' && quoted {
			escaped = true
			continue
		}
		if r == '"' {
			quoted = !quoted
		}
		if r == ';' && !quoted {
			ops = append(ops, text[start:i])
			start = i + 1
		}
	}
	if quoted {
		return o, fmt.Errorf("unclosed EPD string")
	}
	ops = append(ops, text[start:])
	for _, op := range ops {
		op = strings.TrimSpace(op)
		parts := []string{op}
		if i := strings.IndexAny(op, " \t"); i >= 0 {
			parts = []string{op[:i], op[i+1:]}
		}
		if parts[0] == "" {
			continue
		}
		if len(parts) != 2 {
			return o, fmt.Errorf("invalid EPD operation %q", op)
		}
		value := strings.TrimSpace(parts[1])
		switch parts[0] {
		case "id":
			name, err := strconv.Unquote(value)
			if err != nil {
				return o, fmt.Errorf("invalid EPD id: %w", err)
			}
			o.Name = name
		case "hmvc", "fmvn":
			n, err := strconv.Atoi(value)
			if err != nil || n < 0 || (parts[0] == "fmvn" && n == 0) {
				return o, fmt.Errorf("invalid EPD counter %q", op)
			}
			if parts[0] == "hmvc" {
				half = value
			} else {
				full = value
			}
		}
	}
	o.StartFEN = strings.Join(fields, " ") + " " + half + " " + full
	if err := validateOpeningPosition(o.StartFEN); err != nil {
		return o, err
	}
	return o, nil
}
