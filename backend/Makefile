APP_NAME := api
CMD_PATH := ./cmd/$(APP_NAME)
BIN_DIR  := bin

ifeq ($(OS),Windows_NT)
	BIN_EXT := .exe
	OUT_BIN := $(BIN_DIR)/$(APP_NAME)$(BIN_EXT)
	MKDIR   := if not exist "$(BIN_DIR)" mkdir "$(BIN_DIR)"
	RM      := powershell -NoProfile -Command "if (Test-Path '$(BIN_DIR)') { Remove-Item -Recurse -Force '$(BIN_DIR)' }"
else
	BIN_EXT :=
	OUT_BIN := $(BIN_DIR)/$(APP_NAME)
	MKDIR   := mkdir -p $(BIN_DIR)
	RM      := rm -rf $(BIN_DIR)
endif

.PHONY: run build build-arm test fmt vet tidy clean

.DEFAULT_GOAL := run

run: build
	$(OUT_BIN)

build:
	$(MKDIR)
	go build -ldflags="-s -w" -o $(OUT_BIN) $(CMD_PATH)

build-arm:
	$(MKDIR)
ifeq ($(OS),Windows_NT)
	powershell -NoProfile -Command "$$env:GOOS='linux'; $$env:GOARCH='arm64'; $$env:CGO_ENABLED='0'; go build -ldflags='-s -w' -o $(BIN_DIR)/$(APP_NAME)-arm64 $(CMD_PATH)"
else
	GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -ldflags="-s -w" -o $(BIN_DIR)/$(APP_NAME)-arm64 $(CMD_PATH)
endif


test:
	go test -v ./...

fmt:
	gofmt -s -w .

vet:
	go vet ./...

tidy:
	go mod tidy

clean:
	$(RM)
