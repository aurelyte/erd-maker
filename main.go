// Command erd-maker builds the static editor and optionally serves it locally.
package main

import (
	"flag"
	"log"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"
)

func main() {
	buildOnly := flag.Bool("build", false, "write the static site to build/ and exit")
	addr := flag.String("addr", "127.0.0.1:8080", "local server address")
	flag.Parse()

	if err := build("build"); err != nil {
		log.Fatal(err)
	}
	if *buildOnly {
		return
	}
	server := http.Server{
		Addr:              *addr,
		Handler:           http.FileServer(http.Dir("build")),
		ReadHeaderTimeout: 5 * time.Second,
	}
	log.Printf("ERD Maker at http://%s", *addr)
	log.Fatal(server.ListenAndServe())
}

func build(out string) error {
	if err := os.MkdirAll(out, 0755); err != nil {
		return err
	}
	cmd := exec.Command("go", "build", "-trimpath", "-ldflags=-s -w", "-o", filepath.Join(out, "diagram.wasm"), "./cmd/wasm")
	cmd.Env = append(os.Environ(), "GOOS=js", "GOARCH=wasm")
	cmd.Stderr = os.Stderr
	if err := cmd.Run(); err != nil {
		return err
	}

	// The runtime glue must come from the same Go release as the compiler.
	files, err := filepath.Glob("web/*")
	if err != nil {
		return err
	}
	for _, path := range append(files, filepath.Join(runtime.GOROOT(), "lib", "wasm", "wasm_exec.js")) {
		data, err := os.ReadFile(path)
		if err != nil {
			return err
		}
		if err := os.WriteFile(filepath.Join(out, filepath.Base(path)), data, 0644); err != nil {
			return err
		}
	}
	return nil
}
