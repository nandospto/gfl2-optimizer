package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"net/http"
	"path/filepath"
	"time"

	"gfl2-optimizer-backend/internal/handler"
	"gfl2-optimizer-backend/internal/repository"
	"gfl2-optimizer-backend/internal/service"

	_ "modernc.org/sqlite"
)

func main() {
	dbPath := filepath.Join("../", "database", "gfl2accountoptimizer.db")
	dsn := fmt.Sprintf("file:%s?mode=rw&_pragma=foreign_keys(1)&_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)"", filepath.ToSlash(dbPath))
	db, err := sql.Open("sqlite", dsn)

	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	if err := db.PingContext(ctx); err != nil {
		log.Fatalf("erro ao conectar (ping) no SQLite: %v", err)
	}

	repository := repository.NewCharacterRepository(db)
	svc := service.NewCharacterService(repository)
	h := handler.NewCharacterHandler(svc)

	mux := http.NewServeMux()
	// characters
	mux.HandleFunc("GET /api/characters/{id}", h.GetByID)
	mux.HandleFunc("GET /api/characters", h.GetAll)

	// weapons
	mux.HandleFunc("GET /api/weapons/{id}", h.GetByID)
	mux.HandleFunc("GET /api/weapons", h.GetAll)

	// attachments
	mux.HandleFunc("GET /api/attachments/{id}", h.GetByID)
	mux.HandleFunc("GET /api/attachments", h.GetAll)

	fmt.Printf("Connected to SQLite database at %s\n", dbPath)

	err = http.ListenAndServe(":8080", mux)
	if err != nil {
		log.Fatal(err)
	}
}
