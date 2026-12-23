//go:build unix

package main

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"syscall"
)

const pidName = "runner.pid"

// lockDir allows one runner per folder. The kernel drops the lock when the
// process dies, however it dies, and engines do not inherit it.
func lockDir(dir string) (func(), error) {
	f, err := os.OpenFile(filepath.Join(dir, "lock"), os.O_CREATE|os.O_RDWR, 0o644)
	if err != nil {
		return nil, err
	}
	if err := syscall.Flock(int(f.Fd()), syscall.LOCK_EX|syscall.LOCK_NB); err != nil {
		f.Close()
		pid, _ := os.ReadFile(filepath.Join(dir, pidName))
		return nil, fmt.Errorf("another runner (PID %s) is using %s", strings.TrimSpace(string(pid)), dir)
	}
	return func() { f.Close() }, nil
}
