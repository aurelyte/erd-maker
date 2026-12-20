package main

import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestStaticBuild(t *testing.T) {
	dir := t.TempDir()
	if err := build(dir); err != nil {
		t.Fatal(err)
	}
	site := http.FileServer(http.Dir(dir))
	for _, path := range []string{"/", "/diagram.wasm", "/wasm_exec.js", "/style.css", "/app.js", "/i18n.js", "/editors.js", "/export.js", "/render.js", "/diagram.svg", "/icon.svg"} {
		response := httptest.NewRecorder()
		site.ServeHTTP(response, httptest.NewRequest("GET", path, nil))
		if response.Code != http.StatusOK || response.Body.Len() == 0 {
			t.Errorf("missing asset %s", path)
		}
		if path == "/diagram.wasm" && response.Header().Get("Content-Type") != "application/wasm" {
			t.Error("unexpected WebAssembly MIME type")
		}
	}
}
