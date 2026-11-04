# Rungine Makefile
# Ubuntu 24.04 requires webkit2_41 tag

WAILS_TAGS := webkit2_41
# Wails v2.12 binding generation requires a Go 1.25-compatible export format.
WAILS_GO_TOOLCHAIN ?= go1.25.8

.PHONY: dev build clean

dev:
	GOTOOLCHAIN=$(WAILS_GO_TOOLCHAIN) wails dev -tags $(WAILS_TAGS)

build:
	GOTOOLCHAIN=$(WAILS_GO_TOOLCHAIN) wails build -tags $(WAILS_TAGS)

clean:
	rm -rf build/bin
