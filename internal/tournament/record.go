package tournament

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"io"
	"os"
	"sync"
	"time"

	"rungine/internal/chess"
	"rungine/internal/uci"
)

// binhashCache caches SHA256 by binary path. Entries are invalidated when
// the file's size or modtime changes, so a replaced binary is re-hashed.
var binhashCache sync.Map // path -> binhashEntry

type binhashEntry struct {
	size  int64
	mtime time.Time
	sha   string
}

// ComputeBinaryHash returns the SHA256 hex of the binary at path. Cached
// keyed by (path, size, mtime). Returns "" when path is empty or the file
// is unreadable so callers can treat the hash as best-effort metadata.
func ComputeBinaryHash(path string) string {
	if path == "" {
		return ""
	}
	info, err := os.Stat(path)
	if err != nil {
		return ""
	}
	if v, ok := binhashCache.Load(path); ok {
		e := v.(binhashEntry)
		if e.size == info.Size() && e.mtime.Equal(info.ModTime()) {
			return e.sha
		}
	}
	f, err := os.Open(path)
	if err != nil {
		return ""
	}
	defer f.Close()
	h := sha256.New()
	if _, err := io.Copy(h, f); err != nil {
		return ""
	}
	sum := hex.EncodeToString(h.Sum(nil))
	binhashCache.Store(path, binhashEntry{size: info.Size(), mtime: info.ModTime(), sha: sum})
	return sum
}

// PersistedOutcome is the JSON shape stored in games.detail. It carries
// just enough data to rebuild a GameOutcome for replay and
// standings/crosstable computation.
type PersistedOutcome struct {
	GameNumber int                 `json:"gameNumber"`
	Round      string              `json:"round"`
	White      PersistedEngineSpec `json:"white"`
	Black      PersistedEngineSpec `json:"black"`
	StartFEN   string              `json:"startFen,omitempty"`
	StartMoves []string            `json:"startMoves,omitempty"`
	PGN        string              `json:"pgn,omitempty"`
	Error      string              `json:"error,omitempty"`
	Result     *PersistedResult    `json:"result,omitempty"`
}

type PersistedEngineSpec struct {
	Name       string            `json:"name"`
	BinaryPath string            `json:"binaryPath,omitempty"`
	Sha256     string            `json:"sha256,omitempty"`
	Options    map[string]string `json:"options,omitempty"`
	Limit      *TimeControl      `json:"limit,omitempty"`
}

type PersistedResult struct {
	Outcome      string          `json:"outcome"`
	Reason       string          `json:"reason"`
	Loser        string          `json:"loser,omitempty"`
	PlyCount     int             `json:"plyCount"`
	WhiteClockMs int64           `json:"whiteClockMs"`
	BlackClockMs int64           `json:"blackClockMs"`
	StartedAt    time.Time       `json:"startedAt,omitempty"`
	EndedAt      time.Time       `json:"endedAt,omitempty"`
	Moves        []PersistedMove `json:"moves,omitempty"`
	Cause        string          `json:"cause,omitempty"`
	Fault        string          `json:"fault,omitempty"`
}

type PersistedMove struct {
	Ply          int    `json:"ply"`
	Side         string `json:"side"`
	UCI          string `json:"uci"`
	SAN          string `json:"san"`
	HasInfo      bool   `json:"hasInfo,omitempty"`
	Depth        int    `json:"depth,omitempty"`
	EvalCp       *int   `json:"evalCp,omitempty"`
	EvalMate     *int   `json:"evalMate,omitempty"`
	ElapsedMs    int64  `json:"elapsedMs"`
	ClockAfterMs int64  `json:"clockAfterMs"`
}

func ToPersistedOutcome(o GameOutcome) PersistedOutcome {
	po := PersistedOutcome{
		GameNumber: o.Pairing.GameNumber,
		Round:      o.Pairing.Round,
		White:      ToPersistedEngineSpec(o.Pairing.White),
		Black:      ToPersistedEngineSpec(o.Pairing.Black),
		StartFEN:   o.Pairing.StartFEN,
		StartMoves: append([]string(nil), o.Pairing.StartMoves...),
		PGN:        o.PGN,
	}
	if o.Err != nil {
		po.Error = o.Err.Error()
	}
	if o.Result != nil {
		pr := &PersistedResult{
			Outcome:      string(o.Result.Outcome),
			Reason:       string(o.Result.Reason),
			Loser:        o.Result.Loser,
			Fault:        o.Result.Fault,
			PlyCount:     o.Result.PlyCount,
			WhiteClockMs: o.Result.WhiteClock.Milliseconds(),
			BlackClockMs: o.Result.BlackClock.Milliseconds(),
			StartedAt:    o.Result.StartedAt,
			EndedAt:      o.Result.EndedAt,
		}
		if o.Result.Cause != nil {
			pr.Cause = o.Result.Cause.Error()
		}
		pr.Moves = make([]PersistedMove, 0, len(o.Result.Moves))
		for _, m := range o.Result.Moves {
			pm := PersistedMove{
				Ply: m.Ply, Side: string(m.Side),
				UCI: m.UCI, SAN: m.SAN,
				HasInfo:      m.HasInfo,
				ElapsedMs:    m.Elapsed.Milliseconds(),
				ClockAfterMs: m.ClockAfter.Milliseconds(),
			}
			if m.HasInfo {
				pm.Depth = m.Info.Depth
				if m.Info.Score.Mate != nil {
					v := *m.Info.Score.Mate
					pm.EvalMate = &v
				} else if m.Info.Score.Centipawns != nil {
					v := *m.Info.Score.Centipawns
					pm.EvalCp = &v
				}
			}
			pr.Moves = append(pr.Moves, pm)
		}
		po.Result = pr
	}
	return po
}

func ToPersistedEngineSpec(s EngineSpec) PersistedEngineSpec {
	out := PersistedEngineSpec{
		Name:       s.Name,
		BinaryPath: s.BinaryPath,
		Sha256:     ComputeBinaryHash(s.BinaryPath),
		Limit:      s.Limit,
	}
	if len(s.Options) > 0 {
		out.Options = map[string]string{}
		for k, v := range s.Options {
			out.Options[k] = v
		}
	}
	return out
}

func FromPersistedOutcome(po PersistedOutcome) GameOutcome {
	out := GameOutcome{
		Pairing: Pairing{
			GameNumber: po.GameNumber,
			Round:      po.Round,
			White:      FromPersistedEngineSpec(po.White),
			Black:      FromPersistedEngineSpec(po.Black),
			StartFEN:   po.StartFEN,
			StartMoves: append([]string(nil), po.StartMoves...),
		},
		PGN: po.PGN,
	}
	if po.Error != "" {
		out.Err = errors.New(po.Error)
	}
	if po.Result != nil {
		r := &Result{
			Outcome:    chess.Outcome(po.Result.Outcome),
			Reason:     chess.Reason(po.Result.Reason),
			Loser:      po.Result.Loser,
			Fault:      po.Result.Fault,
			PlyCount:   po.Result.PlyCount,
			WhiteClock: time.Duration(po.Result.WhiteClockMs) * time.Millisecond,
			BlackClock: time.Duration(po.Result.BlackClockMs) * time.Millisecond,
			StartedAt:  po.Result.StartedAt,
			EndedAt:    po.Result.EndedAt,
		}
		if po.Result.Cause != "" {
			r.Cause = errors.New(po.Result.Cause)
		}
		r.Moves = make([]MoveRecord, 0, len(po.Result.Moves))
		for _, m := range po.Result.Moves {
			mr := MoveRecord{
				Ply:        m.Ply,
				Side:       chess.Side(m.Side),
				UCI:        m.UCI,
				SAN:        m.SAN,
				HasInfo:    m.HasInfo,
				Elapsed:    time.Duration(m.ElapsedMs) * time.Millisecond,
				ClockAfter: time.Duration(m.ClockAfterMs) * time.Millisecond,
			}
			if m.HasInfo {
				mr.Info = uci.AnalysisInfo{Depth: m.Depth}
				if m.EvalMate != nil {
					v := *m.EvalMate
					mr.Info.Score.Mate = &v
				} else if m.EvalCp != nil {
					v := *m.EvalCp
					mr.Info.Score.Centipawns = &v
				}
			}
			r.Moves = append(r.Moves, mr)
		}
		out.Result = r
	}
	return out
}

func FromPersistedEngineSpec(p PersistedEngineSpec) EngineSpec {
	out := EngineSpec{Name: p.Name, BinaryPath: p.BinaryPath, Limit: p.Limit}
	if len(p.Options) > 0 {
		out.Options = map[string]string{}
		for k, v := range p.Options {
			out.Options[k] = v
		}
	}
	return out
}
