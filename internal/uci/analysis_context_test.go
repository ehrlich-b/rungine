package uci

import (
	"bytes"
	"strings"
	"testing"
)

type recordingWriteCloser struct{ bytes.Buffer }

func (*recordingWriteCloser) Close() error { return nil }

func TestAnalysisInfoCarriesSearchContext(t *testing.T) {
	e := NewEngine("fake", "/unused")
	e.infoCh = make(chan AnalysisInfo, 1)
	e.SetAnalysisContext("search-7", "position-fen")
	e.handleLine(ParsedLine{Type: "info", Data: AnalysisInfo{Depth: 12}})

	info := <-e.infoCh
	if info.EngineID != "fake" || info.AnalysisID != "search-7" || info.PositionFEN != "position-fen" {
		t.Fatalf("unexpected tagged info: %+v", info)
	}
}

func TestScopedAnalysisRollsBackPartialStart(t *testing.T) {
	w := &recordingWriteCloser{}
	e := NewEngine("first", "/unused")
	e.state = EngineStateReady
	e.stdin = w
	m := NewEngineManager()
	defer m.Shutdown()
	m.engines["first"] = e

	err := m.StartAnalysisScoped("search-8", "", nil, []string{"first", "missing"}, GoParams{Infinite: true})
	if err == nil {
		t.Fatal("expected missing-engine error")
	}
	commands := w.String()
	if !strings.Contains(commands, "go infinite\n") || !strings.HasSuffix(commands, "stop\n") {
		t.Fatalf("partial start was not stopped; commands: %q", commands)
	}
	// Prevent Shutdown from trying to signal a process that this fake lacks.
	e.state = EngineStateStopped
}
