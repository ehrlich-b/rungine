//go:build !unix

package main

import "errors"

const pidName = "runner.pid"

func lockDir(string) (func(), error) {
	return nil, errors.New("tourney needs a Unix file lock and does not run on this system")
}
