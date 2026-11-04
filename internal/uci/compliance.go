package uci

import (
	"bufio"
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"os/exec"
	"strings"
	"time"

	"rungine/internal/chess"
)

// ComplianceReport describes the first failure, or all completed protocol probes.
// During identifies the command being tested when a response's grammar fails.
type ComplianceReport struct {
	Engine     string            `json:"engine"`
	Args       []string          `json:"args,omitempty"`
	Passed     bool              `json:"passed"`
	FailedStep string            `json:"failed_step,omitempty"`
	During     string            `json:"during,omitempty"`
	Error      string            `json:"error,omitempty"`
	Name       string            `json:"name,omitempty"`
	Author     string            `json:"author,omitempty"`
	InfoLines  int               `json:"info_lines"`
	Options    int               `json:"options"`
	Checks     []ComplianceCheck `json:"checks"`
}

type ComplianceCheck struct {
	Step    string `json:"step"`
	Command string `json:"command,omitempty"`
	Passed  bool   `json:"passed"`
}

type complianceFailure struct {
	step string
	err  error
}

func (e *complianceFailure) Error() string { return e.err.Error() }
func protocolError(step, format string, args ...any) error {
	return &complianceFailure{step, fmt.Errorf(format, args...)}
}

type complianceLine struct {
	text string
	err  error
}
type complianceSession struct {
	ctx     context.Context
	cmd     *exec.Cmd
	stdin   io.WriteCloser
	stdout  *os.File
	lines   chan complianceLine
	exited  chan struct{}
	waitErr error
	timeout time.Duration
	report  *ComplianceReport
}

// CheckCompliance launches an executable directly (without a shell) and checks
// UCI responses against known legal positions. Each probe has a fixed deadline;
// output floods, missing responses, blocked writes and shutdown cannot extend it.
// A nonpositive timeout selects five seconds per probe. Callers can also bound
// the whole check with ctx. The process is always reaped, including on failure.
func CheckCompliance(ctx context.Context, engine string, args []string, timeout time.Duration) (report ComplianceReport) {
	report = ComplianceReport{Engine: engine, Args: args, Checks: []ComplianceCheck{}}
	if timeout <= 0 {
		timeout = 5 * time.Second
	}
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	s := &complianceSession{ctx: ctx, timeout: timeout, report: &report}
	step := "start"
	defer func() {
		if s.cmd != nil && s.cmd.Process != nil {
			_ = s.cmd.Process.Kill()
			_ = s.stdin.Close()
			_ = s.stdout.Close()
			<-s.exited
		}
	}()
	fail := func(err error) {
		report.FailedStep = step
		var p *complianceFailure
		if errors.As(err, &p) {
			report.FailedStep = p.step
		}
		report.During = step
		report.Error = err.Error()
		report.Checks = append(report.Checks, ComplianceCheck{Step: report.FailedStep})
	}
	if err := s.start(engine, args); err != nil {
		fail(err)
		return
	}
	s.pass("start", "")
	step = "uciok"
	if err := s.handshake(); err != nil {
		fail(err)
		return
	}
	for _, probe := range []struct{ step, command string }{
		{"isready", "isready"}, {"ucinewgame", "ucinewgame"},
	} {
		step = probe.step
		if err := s.ready(probe.command); err != nil {
			fail(err)
			return
		}
		s.pass(step, probe.command)
	}
	// Distinct sides and move histories catch engines that ignore position input.
	probes := []struct {
		positionStep, position, fen string
		moves                       []string
		step, goCommand             string
	}{
		{"position startpos", "position startpos", "", nil, "go depth", "go depth 2"},
		{"position fen", "position fen rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1", "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1", nil, "go nodes", "go nodes 1000"},
		{"position moves", "position startpos moves e2e4 e7e5 g1f3", "", []string{"e2e4", "e7e5", "g1f3"}, "go movetime", "go movetime 50"},
		{"position fen moves", "position fen rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1 moves d2d4", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", []string{"d2d4"}, "go clocks", "go wtime 1000 btime 1000 winc 10 binc 10 movestogo 20"},
	}
	for _, p := range probes {
		step = p.positionStep
		if err := s.ready(p.position); err != nil {
			fail(err)
			return
		}
		s.pass(step, p.position)
		step = p.step
		if err := s.search(p.goCommand, p.fen, p.moves, false); err != nil {
			fail(err)
			return
		}
		s.pass(step, p.goCommand)
	}
	step = "stop"
	if err := s.ready("position startpos"); err != nil {
		fail(err)
		return
	}
	if err := s.search("go infinite", "", nil, true); err != nil {
		fail(err)
		return
	}
	s.pass("stop", "stop")
	step = "quit"
	if err := s.send("quit"); err != nil {
		fail(err)
		return
	}
	s.pass("quit", "quit")
	step = "exit"
	if err := s.shutdown(); err != nil {
		fail(err)
		return
	}
	s.pass("info", "")
	s.pass("exit", "")
	report.Passed = true
	return
}

func (s *complianceSession) pass(step, command string) {
	s.report.Checks = append(s.report.Checks, ComplianceCheck{step, command, true})
}
func (s *complianceSession) start(engine string, args []string) error {
	cmd := exec.Command(engine, args...)
	stdin, err := cmd.StdinPipe()
	if err != nil {
		return err
	}
	reader, writer, err := os.Pipe()
	if err != nil {
		_ = stdin.Close()
		return err
	}
	cmd.Stdout = writer
	// Discard stderr independently of stdout; diagnostics cannot block the child
	// or corrupt the single JSON document emitted by the command.
	if err = cmd.Start(); err != nil {
		_ = stdin.Close()
		_ = reader.Close()
		_ = writer.Close()
		return err
	}
	_ = writer.Close()
	s.cmd, s.stdin, s.stdout = cmd, stdin, reader
	s.lines = make(chan complianceLine, 64)
	s.exited = make(chan struct{})
	go func() { s.waitErr = cmd.Wait(); close(s.exited) }()
	go func() {
		defer close(s.lines)
		scanner := bufio.NewScanner(reader)
		scanner.Buffer(make([]byte, 4096), 64*1024)
		for scanner.Scan() {
			select {
			case s.lines <- complianceLine{text: scanner.Text()}:
			case <-s.ctx.Done():
				return
			}
		}
		if err := scanner.Err(); err != nil {
			select {
			case s.lines <- complianceLine{err: err}:
			case <-s.ctx.Done():
			}
		}
	}()
	return nil
}

func (s *complianceSession) shutdown() error {
	timer := time.NewTimer(s.timeout)
	defer timer.Stop()
	lines, exited := s.lines, s.exited
	// Process exit and stdout EOF are independent. Drain the scanner through
	// EOF even if Wait has already returned, and still wait for process exit
	// if the engine closes stdout first. Neither output nor a flood resets time.
	for lines != nil || exited != nil {
		select {
		case <-timer.C:
			return fmt.Errorf("timeout waiting for exit and stdout EOF after quit")
		case <-s.ctx.Done():
			return s.ctx.Err()
		default:
		}
		select {
		case line, ok := <-lines:
			if !ok {
				lines = nil
				continue
			}
			if line.err != nil {
				return fmt.Errorf("engine stdout: %w", line.err)
			}
			fields := strings.Fields(line.text)
			if len(fields) == 0 {
				continue
			}
			switch fields[0] {
			case "info":
				if err := s.info(fields[1:]); err != nil {
					return protocolError("info", "%v: %s", err, line.text)
				}
			case "bestmove":
				return protocolError("bestmove", "unsolicited bestmove: %s", line.text)
			}
		case <-exited:
			exited = nil
		case <-timer.C:
			return fmt.Errorf("timeout waiting for exit and stdout EOF after quit")
		case <-s.ctx.Done():
			return s.ctx.Err()
		}
	}
	if s.waitErr != nil {
		return fmt.Errorf("engine exit: %w", s.waitErr)
	}
	return nil
}

func (s *complianceSession) send(command string) error {
	done := make(chan error, 1)
	go func() { _, err := io.WriteString(s.stdin, command+"\n"); done <- err }()
	timer := time.NewTimer(s.timeout)
	defer timer.Stop()
	select {
	case err := <-done:
		return err
	case <-timer.C:
		return fmt.Errorf("timeout writing %s", command)
	case <-s.ctx.Done():
		return s.ctx.Err()
	}
}

var errComplianceStopDue = errors.New("stop due")

func (s *complianceSession) read(timer *time.Timer, wake <-chan time.Time) (string, error) {
	// Check the deadline before selecting output so a flood cannot starve it.
	select {
	case <-timer.C:
		return "", fmt.Errorf("response timeout")
	case <-s.ctx.Done():
		return "", s.ctx.Err()
	default:
	}
	select {
	case <-wake:
		return "", errComplianceStopDue
	default:
	}
	select {
	case <-wake:
		return "", errComplianceStopDue
	case line, ok := <-s.lines:
		if !ok {
			select {
			case <-s.exited:
				return "", fmt.Errorf("engine closed stdout (exit: %v)", s.waitErr)
			default:
				return "", fmt.Errorf("engine closed stdout")
			}
		}
		return strings.TrimSpace(line.text), line.err
	case <-timer.C:
		return "", fmt.Errorf("response timeout")
	case <-s.ctx.Done():
		return "", s.ctx.Err()
	}
}
func (s *complianceSession) handshake() error {
	if err := s.send("uci"); err != nil {
		return protocolError("uci", "%v", err)
	}
	s.pass("uci", "uci")
	timer := time.NewTimer(s.timeout)
	defer timer.Stop()
	disableBook := false
	for {
		line, err := s.read(timer, nil)
		if err != nil {
			return err
		}
		fields := strings.Fields(line)
		if len(fields) == 0 {
			continue
		}
		switch fields[0] {
		case "id":
			if len(fields) < 3 || (fields[1] != "name" && fields[1] != "author") {
				return protocolError("id", "invalid id: %s", line)
			}
			if fields[1] == "name" {
				s.report.Name = strings.Join(fields[2:], " ")
			} else {
				s.report.Author = strings.Join(fields[2:], " ")
			}
		case "option":
			if err := validateComplianceOption(fields[1:]); err != nil {
				return protocolError("option", "%v: %s", err, line)
			}
			// Disable opening books so go infinite actually exercises stop.
			s.report.Options++
			if strings.HasPrefix(strings.Join(fields, " "), "option name OwnBook type check") {
				disableBook = true
			}
		case "info":
			if err := s.info(fields[1:]); err != nil {
				return protocolError("info", "%v", err)
			}
		case "bestmove":
			return protocolError("bestmove", "unsolicited bestmove: %s", line)
		case "uciok":
			if len(fields) != 1 {
				return protocolError("uciok", "invalid uciok: %s", line)
			}
			if s.report.Name == "" || s.report.Author == "" {
				return protocolError("id", "missing id name or id author before uciok")
			}
			s.pass("id", "")
			s.pass("option", "")
			s.pass("uciok", "")
			if disableBook {
				if err := s.send("setoption name OwnBook value false"); err != nil {
					return protocolError("option", "%v", err)
				}
			}
			return nil
			// Banners and extension tokens are allowed by UCI's unknown-token rule.
		}
	}
}
func (s *complianceSession) ready(command string) error {
	if command != "isready" {
		if err := s.send(command); err != nil {
			return err
		}
	}
	if err := s.send("isready"); err != nil {
		return err
	}
	timer := time.NewTimer(s.timeout)
	defer timer.Stop()
	for {
		line, err := s.read(timer, nil)
		if err != nil {
			return err
		}
		fields := strings.Fields(line)
		if len(fields) == 0 {
			continue
		}
		switch fields[0] {
		case "readyok":
			if len(fields) != 1 {
				return fmt.Errorf("invalid readyok: %s", line)
			}
			return nil
		case "info":
			if err := s.info(fields[1:]); err != nil {
				return protocolError("info", "%v", err)
			}
		case "bestmove":
			return protocolError("bestmove", "unsolicited bestmove: %s", line)
		}
	}
}
func (s *complianceSession) search(command, fen string, moves []string, infinite bool) error {
	if err := s.send(command); err != nil {
		return err
	}
	timer := time.NewTimer(s.timeout)
	defer timer.Stop()
	var stopTimer *time.Timer
	var stop <-chan time.Time
	if infinite {
		stopTimer = time.NewTimer(100 * time.Millisecond)
		defer stopTimer.Stop()
		stop = stopTimer.C
	}
	if infinite {
		s.pass("go infinite", command)
	}
	stopped := false
	for {
		line, err := s.read(timer, stop)
		if errors.Is(err, errComplianceStopDue) {
			if err := s.send("stop"); err != nil {
				return err
			}
			stopped = true
			stop = nil
			timer.Reset(s.timeout)
			continue
		}
		if err != nil {
			return err
		}
		fields := strings.Fields(line)
		if len(fields) == 0 {
			continue
		}
		switch fields[0] {
		case "info":
			if err := s.info(fields[1:]); err != nil {
				return protocolError("info", "%v: %s", err, line)
			}
		case "bestmove":
			if infinite && !stopped {
				return protocolError("stop", "bestmove before stop on infinite search")
			}
			if err := validateComplianceBestMove(fields, fen, moves); err != nil {
				return protocolError("bestmove", "%v", err)
			}
			s.pass("bestmove", "")
			return nil
		}
	}
}

func validateComplianceBestMove(fields []string, fen string, moves []string) error {
	if len(fields) != 2 && (len(fields) != 4 || fields[2] != "ponder") {
		return fmt.Errorf("invalid bestmove grammar: %s", strings.Join(fields, " "))
	}
	game := chess.NewGame()
	if fen != "" {
		var err error
		game, err = chess.FromFEN(fen)
		if err != nil {
			return err
		}
	}
	for _, move := range moves {
		if err := game.PushUCI(move); err != nil {
			return err
		}
	}
	if err := game.PushUCI(fields[1]); err != nil {
		return fmt.Errorf("illegal bestmove: %w", err)
	}
	if len(fields) == 4 {
		if err := game.PushUCI(fields[3]); err != nil {
			return fmt.Errorf("illegal ponder move: %w", err)
		}
	}
	return nil
}

func (s *complianceSession) info(fields []string) error {
	if err := validateComplianceInfo(fields); err != nil {
		return err
	}
	s.report.InfoLines++
	return nil
}
