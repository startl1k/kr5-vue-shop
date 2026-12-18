package main

import (
	"encoding/json"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func TestAPI(t *testing.T) {
	catalog, err := os.ReadFile("../public/products.json")
	if err != nil {
		t.Fatal(err)
	}
	staticDir := t.TempDir()
	if err := os.WriteFile(filepath.Join(staticDir, "index.html"), []byte("ТИХО"), 0600); err != nil {
		t.Fatal(err)
	}
	handler, err := newHandler(catalog, staticDir)
	if err != nil {
		t.Fatal(err)
	}

	valid := `{"name":"Тест","email":"test@example.com","phone":"+7 999 123-45-67","productId":"1","comment":"","agreement":true}`
	cart := `{"name":"Тест","email":"test@example.com","phone":"89991234567","productId":"cart","agreement":true,"cart":[{"id":1,"quantity":2}]}`
	cases := []struct {
		name, method, url, body string
		status                  int
	}{
		{"catalog", "GET", "/api/products", "", 200},
		{"product", "GET", "/api/products/1", "", 200},
		{"missing", "GET", "/api/products/999", "", 404},
		{"bad id", "GET", "/api/products/abc", "", 404},
		{"valid order", "POST", "/api/orders", valid, 201},
		{"valid cart", "POST", "/api/orders", cart, 201},
		{"empty order", "POST", "/api/orders", `{}`, 422},
		{"bad email", "POST", "/api/orders", strings.Replace(valid, "test@example.com", "invalid", 1), 422},
		{"bad phone", "POST", "/api/orders", strings.Replace(valid, "+7 999 123-45-67", "123", 1), 422},
		{"no agreement", "POST", "/api/orders", strings.Replace(valid, "true", "false", 1), 422},
		{"unknown product", "POST", "/api/orders", strings.Replace(valid, `"productId":"1"`, `"productId":"999"`, 1), 422},
		{"empty cart", "POST", "/api/orders", strings.Replace(cart, `[{"id":1,"quantity":2}]`, `[]`, 1), 422},
		{"unavailable cart", "POST", "/api/orders", strings.Replace(cart, `"id":1`, `"id":4`, 1), 422},
		{"bad quantity", "POST", "/api/orders", strings.Replace(cart, `"quantity":2`, `"quantity":0`, 1), 422},
		{"large quantity", "POST", "/api/orders", strings.Replace(cart, `"quantity":2`, `"quantity":100`, 1), 422},
		{"malformed json", "POST", "/api/orders", `{`, 400},
		{"trailing json", "POST", "/api/orders", valid + `{}`, 400},
		{"unknown field", "POST", "/api/orders", `{"unexpected":true}`, 400},
		{"large body", "POST", "/api/orders", `{"comment":"` + strings.Repeat("x", 17000) + `"}`, 400},
		{"wrong method", "GET", "/api/orders", "", 404},
		{"unknown api", "GET", "/api/unknown", "", 404},
		{"static app", "GET", "/", "", 200},
		{"missing asset", "GET", "/missing.js", "", 404},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			response := httptest.NewRecorder()
			handler.ServeHTTP(response, httptest.NewRequest(tc.method, tc.url, strings.NewReader(tc.body)))
			if response.Code != tc.status {
				t.Fatalf("status = %d, want %d: %s", response.Code, tc.status, response.Body.String())
			}
			if tc.status == 201 {
				var result struct {
					ID string `json:"id"`
				}
				if err := json.Unmarshal(response.Body.Bytes(), &result); err != nil || !strings.HasPrefix(result.ID, "SHOP-") {
					t.Fatalf("invalid response: %s", response.Body.String())
				}
			}
		})
	}
}

func TestRejectBrokenCatalog(t *testing.T) {
	for _, catalog := range []string{`{`, `[{}]`, `[{"id":1},{"id":1}]`} {
		if _, err := newHandler([]byte(catalog), t.TempDir()); err == nil {
			t.Errorf("expected error for %s", catalog)
		}
	}
}
