package main

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"testing"
	"time"
)

type client struct {
	h     http.Handler
	token string
}

func (c client) request(method, route, body string, headers ...string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(method, route, strings.NewReader(body))
	r.Header.Set("Origin", site)
	r.Header.Set("Authorization", "Bearer "+c.token)
	r.Header.Set("Content-Type", "application/octet-stream")
	for i := 0; i < len(headers); i += 2 {
		r.Header.Set(headers[i], headers[i+1])
	}
	w := httptest.NewRecorder()
	c.h.ServeHTTP(w, r)
	return w
}
func check(t *testing.T, r *httptest.ResponseRecorder, status int) {
	t.Helper()
	if r.Code != status {
		t.Fatalf("got %d want %d", r.Code, status)
	}
	if !strings.Contains(r.Header().Get("Cache-Control"), "no-store") {
		t.Fatal("missing no-store")
	}
}
func start(t *testing.T) (*service, client) {
	t.Helper()
	proof := random(32)
	s, err := openStore(filepath.Join(t.TempDir(), "test.db"), digest(proof))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { s.db.Close() })
	c := client{s.routes(), proof}
	w := c.request("POST", "/v1/login", "")
	check(t, w, 200)
	var a struct{ Token string }
	if json.Unmarshal(w.Body.Bytes(), &a) != nil || len(a.Token) != 64 || a.Token == proof {
		t.Fatal("login")
	}
	c.token = a.Token
	return s, c
}
func TestOwner(t *testing.T) {
	dir := filepath.Join(t.TempDir(), "new")
	if err := initOwner(dir); err != nil {
		t.Fatal(err)
	}
	if initOwner(dir) == nil {
		t.Fatal("overwrite")
	}
	text, _ := os.ReadFile(filepath.Join(dir, "同步码.txt"))
	owner, _ := os.ReadFile(filepath.Join(dir, "owner.sha256"))
	key := strings.ReplaceAll(strings.Split(string(text), "\n")[2], "-", "")
	if len(key) != 32 || digest(digest("yanyuan:login:1:"+key)) != strings.TrimSpace(string(owner)) {
		t.Fatal("key")
	}
}
func TestSession(t *testing.T) {
	s, c := start(t)
	check(t, c.request("GET", "/v1/history", "", "Origin", "https://other.invalid"), 403)
	check(t, c.request("GET", "/v1/history", "", "Authorization", ""), 401)
	check(t, c.request("POST", "/v1/login", ""), 401)
	check(t, c.request("POST", "/v1/logout", ""), 204)
	check(t, c.request("GET", "/v1/history", ""), 401)
	_, err := s.db.Exec("INSERT INTO sessions VALUES(?,?,?)", digest(c.token), time.Now().Unix()-1, s.owner)
	if err != nil {
		t.Fatal(err)
	}
	check(t, c.request("GET", "/v1/history", ""), 401)
}
func TestConflict(t *testing.T) {
	_, c := start(t)
	var wg sync.WaitGroup
	results := make(chan int, 2)
	for i := 0; i < 2; i++ {
		wg.Add(1)
		go func() { defer wg.Done(); results <- c.request("POST", "/v1/data/0", "\x01"+random(32)).Code }()
	}
	wg.Wait()
	status := map[int]bool{<-results: true, <-results: true}
	if !status[409] || !status[200] {
		t.Fatal(status)
	}
	check(t, c.request("POST", "/v1/data/1", "bad"), 400)
	check(t, c.request("POST", "/v1/data/1", strings.Repeat("x", maxData+1)), 413)
	check(t, c.request("GET", "/v1/data/2", ""), 404)
}
func TestSnapshot(t *testing.T) {
	s, c := start(t)
	id := "/v1/photos/11111111-1111-4111-b111-111111111111"
	tag := random(32)
	b := "\x01" + random(36)
	check(t, c.request("POST", id, b, "If-Match", "new", "X-Photo-Tag", tag), 200)
	check(t, c.request("POST", id, b, "If-Match", "new", "X-Photo-Tag", tag), 409)
	check(t, c.request("POST", "/v1/data/0", b), 200)
	snap := filepath.Join(t.TempDir(), "archive.db")
	if err := backup(s.db, snap); err != nil {
		t.Fatal(err)
	}
	check(t, c.request("POST", "/v1/data/1", "\x01"+random(60)), 200)
	restored, err := openStore(snap, s.owner)
	if err != nil {
		t.Fatal(err)
	}
	defer restored.db.Close()
	c.h = restored.routes()
	for _, route := range []string{id, "/v1/data/1"} {
		r := c.request("GET", route, "")
		check(t, r, 200)
		if r.Body.String() != b {
			t.Fatal(route)
		}
	}
	check(t, c.request("GET", "/v1/data/2", ""), 404)
}

func TestNoteAttachment(t *testing.T) {
	_, c := start(t)
	id := "11111111-1111-4111-b111-111111111111"
	path := "/v1/attachments/" + id
	tag, b := random(32), "\x01"+random(36)
	for _, v := range []string{tag, tag} {
		check(t, c.request("POST", path, b, "If-Match", "new", "X-Photo-Tag", v), 200)
	}
	check(t, c.request("POST", path, b, "If-Match", "new", "X-Photo-Tag", random(32)), 409)
	r := c.request("GET", path, "")
	check(t, r, 200)
	if r.Body.String() != b {
		t.Fatal("attachment changed")
	}
	if strings.Contains(c.request("GET", "/v1/photos", "").Body.String(), id) {
		t.Fatal("attachment exposed in album")
	}
	check(t, c.request("GET", "/v1/photos/"+id, ""), 404)
}
