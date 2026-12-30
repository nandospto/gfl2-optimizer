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
	dsn := fmt.Sprintf("file:%s?mode=rw&_pragma=foreign_keys(1)&_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)", filepath.ToSlash(dbPath))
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

	characterrepository := repository.NewCharacterRepository(db)
	charactersvc := service.NewCharacterService(characterrepository)

	weaponrepository := repository.NewWeaponRepository(db)
	weaponsvc := service.NewWeaponService(weaponrepository)

	attachmentrepository := repository.NewAttachmentRepository(db)
	attachmentsvc := service.NewAttachmentService(attachmentrepository)

	catalogrepository := repository.NewCatalogRepository(db)
	catalogsvc := service.NewCatalogService(catalogrepository)

	hcharacter := handler.NewCharacterHandler(charactersvc)
	hweapon := handler.NewWeaponHandler(weaponsvc)
	hattachment := handler.NewAttachmentHandler(attachmentsvc)
	hcatalog := handler.NewCatalogHandler(catalogsvc)

	mux := http.NewServeMux()
	// characters
	mux.HandleFunc("POST /api/characters", hcharacter.Add)
	mux.HandleFunc("GET /api/characters/{id}", hcharacter.GetByID)
	mux.HandleFunc("GET /api/characters/full/{id}", hcharacter.GetFullByID)
	mux.HandleFunc("GET /api/characters", hcharacter.GetAll)
	mux.HandleFunc("PUT /api/characters/{id}", hcharacter.Update)

	// weapons
	mux.HandleFunc("GET /api/weapons/{id}", hweapon.GetByID)
	mux.HandleFunc("GET /api/weapons/full/{id}", hweapon.GetFullByID)
	mux.HandleFunc("GET /api/weapons", hweapon.GetAll)
	mux.HandleFunc("POST /api/weapons", hweapon.Add)
	mux.HandleFunc("PUT /api/weapons/{id}", hweapon.Update)
	mux.HandleFunc("DELETE /api/weapons/{id}", hweapon.Delete)

	// attachments
	mux.HandleFunc("GET /api/attachments/{id}", hattachment.GetByID)
	mux.HandleFunc("GET /api/attachments", hattachment.GetAll)
	mux.HandleFunc("POST /api/attachments", hattachment.Add)
	mux.HandleFunc("PUT /api/attachments/{id}", hattachment.Update)
	mux.HandleFunc("DELETE /api/attachments/{id}", hattachment.Delete)

	// Extras
	mux.HandleFunc("GET /api/catalogsets", hcatalog.GetAllSets)
	mux.HandleFunc("GET /api/catalogweapons", hcatalog.GetAllWeaponsCat)
	mux.HandleFunc("GET /api/catalogcharacters", hcatalog.GetAllCharactersCat)
	mux.HandleFunc("GET /api/catalogallowedattachmenttypes", hcatalog.GetAllowedAttachmentTypes)

	// Inventory
	// inventory
	// mux.HandleFunc("GET /api/inventory", hinventory.GetAll)
	// mux.HandleFunc("POST /api/inventory", hinventory.Add)
	// mux.HandleFunc("PUT /api/inventory/{id}", hinventory.Update)
	// mux.HandleFunc("DELETE /api/inventory/{id}", hinventory.Delete)

	fmt.Printf("Connected to SQLite database at %s\n", dbPath)

	err = http.ListenAndServe(":8080", mux)
	if err != nil {
		log.Fatal(err)
	}
}
