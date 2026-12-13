// Personal, single-owner store. Only encrypted application data crosses the API.
package main

import (
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"log"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"syscall"
	"time"

	_ "modernc.org/sqlite"
)

const maxData = 4 << 20
const maxPhoto = 14 << 20
const maxAlbum = 3 << 30
const site = "https://math.hwj123hwj.asia"
const app = "https://appassets.androidplatform.net"

type service struct {
	db      *sql.DB
	owner   string
	origins map[string]bool
	write   sync.Mutex
	slots   chan struct{}
}

func digest(s string) string { return fmt.Sprintf("%x", sha256.Sum256([]byte(s))) }
func random(n int) string {
	b := make([]byte, n)
	if _, err := rand.Read(b); err != nil {
		panic(err)
	}
	return hex.EncodeToString(b)
}
func initOwner(dir string) error {
	if err := os.Mkdir(dir, 0700); err != nil {
		return err
	}
	key := random(16)
	var groups []string
	for i := 0; i < len(key); i += 4 {
		groups = append(groups, key[i:i+4])
	}
	text := "燕园自习室 · 个人同步码\n\n" + strings.Join(groups, "-") + "\n\n在手机和电脑的「全年计划 → 数据同步」输入同一份同步码。\n请另外保留一份离线副本。不要分享、上传到仓库或发到聊天里。丢失后服务器无法解密记录。\n"
	if err := os.WriteFile(filepath.Join(dir, "同步码.txt"), []byte(text), 0600); err != nil {
		return err
	}
	return os.WriteFile(filepath.Join(dir, "owner.sha256"), []byte(digest(digest("yanyuan:login:1:"+key))+"\n"), 0600)
}

var hex64 = regexp.MustCompile("^[a-f0-9]{64}$")
var photoID = regexp.MustCompile("^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$")

func openStore(file, owner string) (*service, error) {
	if !hex64.MatchString(owner) {
		return nil, errors.New("invalid owner verifier")
	}
	db, err := sql.Open("sqlite", file)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	_, err = db.Exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;
 CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, until INTEGER NOT NULL, owner TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS history (id INTEGER PRIMARY KEY AUTOINCREMENT, stamp INTEGER NOT NULL, data BLOB NOT NULL);
 CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, tag TEXT NOT NULL, data BLOB NOT NULL);`)
	if err != nil {
		db.Close()
		return nil, err
	}
	return &service{db: db, owner: owner, origins: map[string]bool{site: true, app: true}, slots: make(chan struct{}, 3)}, nil
}

func reply(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(v)
}
func fail(w http.ResponseWriter, n int) { http.Error(w, http.StatusText(n), n) }
func (s *service) routes() http.Handler {
	m := http.NewServeMux()
	m.HandleFunc("GET /v1/history", s.history)
	m.HandleFunc("GET /v1/data/{id}", s.download)
	m.HandleFunc("POST /v1/data/{id}", s.put)
	m.HandleFunc("GET /v1/attachments/{id}", s.download)
	m.HandleFunc("POST /v1/attachments/{id}", s.put)
	m.HandleFunc("GET /v1/photos", s.photos)
	m.HandleFunc("GET /v1/photos/{id}", s.download)
	m.HandleFunc("POST /v1/photos/{id}", s.put)
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		h := w.Header()
		h.Set("Cache-Control", "private, no-store")
		h.Set("X-Content-Type-Options", "nosniff")
		h.Set("Vary", "Origin")
		if r.Method == "GET" && r.URL.Path == "/healthz" {
			reply(w, map[string]bool{"ok": true})
			return
		}
		if o := r.Header.Get("Origin"); o != "" {
			if !s.origins[o] {
				fail(w, 403)
				return
			}
			h.Set("Access-Control-Allow-Origin", o)
			h.Set("Access-Control-Allow-Headers", "Authorization, Content-Type, If-Match, X-Photo-Tag")
			h.Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			h.Set("Access-Control-Max-Age", "3600")
		}
		if r.Method == "OPTIONS" {
			w.WriteHeader(204)
			return
		}
		raw, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !ok || !hex64.MatchString(raw) {
			fail(w, 401)
			return
		}
		hash := digest(raw)
		select {
		case s.slots <- struct{}{}:
			defer func() { <-s.slots }()
		default:
			fail(w, 503)
			return
		}
		if r.Method == "POST" && r.URL.Path == "/v1/login" {
			if subtle.ConstantTimeCompare([]byte(hash), []byte(s.owner)) != 1 {
				fail(w, 401)
				return
			}
			token := random(32)
			now := time.Now().Unix()
			_, err := s.db.Exec("DELETE FROM sessions WHERE until<=? OR owner<>?", now, s.owner)
			if err == nil {
				_, err = s.db.Exec("INSERT INTO sessions VALUES(?,?,?)", digest(token), now+90*86400, s.owner)
			}
			if err != nil {
				fail(w, 500)
				return
			}
			reply(w, map[string]string{"token": token})
			return
		}
		var valid int
		if err := s.db.QueryRow("SELECT 1 FROM sessions WHERE hash=? AND until>? AND owner=?", hash, time.Now().Unix(), s.owner).Scan(&valid); err != nil {
			fail(w, 401)
			return
		}
		if r.Method == "POST" && r.URL.Path == "/v1/logout" {
			if _, err := s.db.Exec("DELETE FROM sessions WHERE hash=?", hash); err != nil {
				fail(w, 500)
				return
			}
			w.WriteHeader(204)
			return
		}
		m.ServeHTTP(w, r)
	})
}

type revision struct {
	ID    int64 `json:"id"`
	Stamp int64 `json:"stamp"`
}

func (s *service) history(w http.ResponseWriter, r *http.Request) {
	rows, err := s.db.QueryContext(r.Context(), "SELECT id,stamp FROM history ORDER BY id DESC")
	if err != nil {
		fail(w, 500)
		return
	}
	defer rows.Close()
	all := []revision{}
	for rows.Next() {
		var a revision
		if rows.Scan(&a.ID, &a.Stamp) != nil {
			fail(w, 500)
			return
		}
		all = append(all, a)
	}
	if rows.Err() != nil {
		fail(w, 500)
		return
	}
	reply(w, all)
}
func (s *service) photos(w http.ResponseWriter, r *http.Request) {
	rows, err := s.db.QueryContext(r.Context(), "SELECT id,tag FROM photos WHERE id NOT LIKE 'note:%' ORDER BY rowid DESC")
	if err != nil {
		fail(w, 500)
		return
	}
	defer rows.Close()
	all := map[string]string{}
	for rows.Next() {
		var id, tag string
		if rows.Scan(&id, &tag) != nil {
			fail(w, 500)
			return
		}
		all[id] = tag
	}
	if rows.Err() != nil {
		fail(w, 500)
		return
	}
	reply(w, all)
}
func (s *service) download(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	q := "SELECT data FROM history WHERE id=?"
	if strings.HasPrefix(r.URL.Path, "/v1/attachments/") {
		id = "note:" + id
		q = "SELECT data FROM photos WHERE id=?"
	}
	if strings.HasPrefix(r.URL.Path, "/v1/photos/") {
		q = "SELECT data FROM photos WHERE id=?"
	}
	var b []byte
	err := s.db.QueryRowContext(r.Context(), q, id).Scan(&b)
	if errors.Is(err, sql.ErrNoRows) {
		fail(w, 404)
		return
	}
	if err != nil {
		fail(w, 500)
		return
	}
	w.Header().Set("Content-Type", "application/octet-stream")
	_, _ = w.Write(b)
}
func (s *service) put(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")
	attachment := strings.HasPrefix(r.URL.Path, "/v1/attachments/")
	photo := attachment || strings.HasPrefix(r.URL.Path, "/v1/photos/")
	limit := int64(maxData)
	if photo {
		limit = maxPhoto
	}
	if r.Header.Get("Content-Type") != "application/octet-stream" {
		fail(w, 415)
		return
	}
	b, err := io.ReadAll(http.MaxBytesReader(w, r.Body, limit))
	if err != nil {
		fail(w, 413)
		return
	}
	if len(b) < 30 || b[0] != 1 {
		fail(w, 400)
		return
	}
	s.write.Lock()
	defer s.write.Unlock()
	tx, err := s.db.BeginTx(r.Context(), nil)
	if err != nil {
		fail(w, 500)
		return
	}
	defer tx.Rollback()
	var rev int64
	if photo {
		tag := r.Header.Get("X-Photo-Tag")
		if !photoID.MatchString(id) || !hex64.MatchString(tag) {
			fail(w, 400)
			return
		}
		if attachment {
			id = "note:" + id
		}
		var last string
		var size int64
		err = tx.QueryRow("SELECT tag FROM photos WHERE id=?", id).Scan(&last)
		if errors.Is(err, sql.ErrNoRows) {
			last = "new"
		} else if err != nil {
			fail(w, 500)
			return
		}
		if attachment && last != "new" {
			if last == tag {
				reply(w, map[string]int{"id": 0})
			} else {
				fail(w, 409)
			}
			return
		}
		if last != r.Header.Get("If-Match") {
			fail(w, 409)
			return
		}
		if tx.QueryRow("SELECT coalesce(sum(length(data)),0) FROM photos WHERE id<>?", id).Scan(&size) != nil {
			fail(w, 500)
			return
		}
		if size+int64(len(b)) > maxAlbum {
			fail(w, 507)
			return
		}
		_, err = tx.Exec("INSERT INTO photos VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET tag=excluded.tag,data=excluded.data", id, tag, b)
	} else {
		if tx.QueryRow("SELECT coalesce(max(id),0) FROM history").Scan(&rev) != nil {
			fail(w, 500)
			return
		}
		if id != strconv.FormatInt(rev, 10) {
			fail(w, 409)
			return
		}
		var res sql.Result
		res, err = tx.Exec("INSERT INTO history(stamp,data) VALUES(?,?)", time.Now().UnixMilli(), b)
		if err == nil {
			rev, err = res.LastInsertId()
		}
		// Keep 40 recent edits and the last revision of each of the past 30 days.
		if err == nil {
			_, err = tx.Exec(`DELETE FROM history WHERE id<=? AND id NOT IN
    (SELECT max(id) FROM history WHERE stamp>=? GROUP BY (stamp+28800000)/86400000)`, rev-40, time.Now().Add(-30*24*time.Hour).UnixMilli())
		}
	}
	if err != nil || tx.Commit() != nil {
		fail(w, 500)
		return
	}
	reply(w, map[string]int64{"id": rev})
}

func backup(db *sql.DB, path string) error {
	tmp := path + "." + random(6)
	defer os.Remove(tmp)
	if _, err := db.Exec("VACUUM INTO ?", tmp); err != nil {
		return err
	}
	check, err := sql.Open("sqlite", tmp)
	if err != nil {
		return err
	}
	var result string
	err = check.QueryRow("PRAGMA quick_check").Scan(&result)
	check.Close()
	if err != nil || result != "ok" {
		return errors.New("snapshot check failed")
	}
	return os.Rename(tmp, path)
}
func main() {
	syscall.Umask(0077)
	initDir := flag.String("init", "", "create a new private owner directory")
	file := flag.String("db", "data.db", "SQLite file")
	owner := flag.String("owner", "owner.sha256", "path to owner verifier")
	addr := flag.String("listen", "127.0.0.1:18746", "loopback listener")
	dev := flag.String("dev-origin", "", "extra localhost origin for tests")
	out := flag.String("backup", "", "write checked snapshot and exit")
	flag.Parse()
	if *initDir != "" {
		if err := initOwner(*initDir); err != nil {
			log.Fatal(err)
		}
		return
	}
	if *out != "" {
		if _, err := os.Stat(*file); err != nil {
			log.Fatal(err)
		}
		if _, err := os.Stat(*out); !errors.Is(err, os.ErrNotExist) {
			log.Fatal("backup target exists")
		}
		db, err := sql.Open("sqlite", *file)
		if err != nil {
			log.Fatal(err)
		}
		defer db.Close()
		if err = backup(db, *out); err != nil {
			log.Fatal(err)
		}
		return
	}
	b, err := os.ReadFile(*owner)
	if err != nil {
		log.Fatal(err)
	}
	s, err := openStore(*file, strings.TrimSpace(string(b)))
	if err != nil {
		log.Fatal(err)
	}
	defer s.db.Close()
	if *dev != "" {
		if !regexp.MustCompile(`^http://127\.0\.0\.1:[0-9]+$`).MatchString(*dev) {
			log.Fatal("invalid development origin")
		}
		s.origins[*dev] = true
	}
	host, _, err := net.SplitHostPort(*addr)
	if err != nil || !net.ParseIP(host).IsLoopback() {
		log.Fatal("loopback only")
	}
	srv := &http.Server{Addr: *addr, Handler: s.routes(), ReadHeaderTimeout: 5 * time.Second, ReadTimeout: 120 * time.Second, WriteTimeout: 150 * time.Second, IdleTimeout: 40 * time.Second, MaxHeaderBytes: 16384}
	log.Fatal(srv.ListenAndServe())
}
