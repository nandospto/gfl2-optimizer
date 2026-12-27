package repository

import (
	"context"
	"database/sql"
)

type AttachmentCatalog struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Effect string `json:"effect"`
}

type WeaponCatalog struct {
	ID     int64   `json:"id"`
	Name   string  `json:"name"`
	Rarity string  `json:"rarity"`
	Type   string  `json:"type"`
	Attack float64 `json:"attack"`
}

type CharacterCatalog struct {
	ID         int64   `json:"id"`
	Name       string  `json:"name"`
	Rarity     string  `json:"rarity"`
	Element    string  `json:"element"`
	WeaponType float64 `json:"weapon_type"`
}

type CatalogRepository struct {
	db *sql.DB
}

func NewCatalogRepository(db *sql.DB) *CatalogRepository {
	return &CatalogRepository{db: db}
}

// Get All Game Attachments Sets
func (r *CatalogRepository) GetAllSets(ctx context.Context) ([]*AttachmentCatalog, error) {
	const q = `
		SELECT id, name, rarity, type
		FROM set_catalog`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var attachments []*AttachmentCatalog = make([]*AttachmentCatalog, 0)

	for rows.Next() {
		var c AttachmentCatalog
		err := rows.Scan(
			&c.ID, &c.Name, &c.Effect,
		)
		if err != nil {
			return nil, err
		}
		attachments = append(attachments, &c)
	}

	if rows.Err() != nil {
		return nil, rows.Err()
	}

	return attachments, nil
}

// Get All Game Weapons
func (r *CatalogRepository) GetAllWeaponsCat(ctx context.Context) ([]*WeaponCatalog, error) {
	const q = `
		SELECT id, name, rarity, type, attack
		FROM set_catalog`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var attachments []*WeaponCatalog = make([]*WeaponCatalog, 0)

	for rows.Next() {
		var c WeaponCatalog
		err := rows.Scan(
			&c.ID, &c.Name, &c.Rarity, &c.Type, &c.Attack,
		)
		if err != nil {
			return nil, err
		}
		attachments = append(attachments, &c)
	}

	if rows.Err() != nil {
		return nil, rows.Err()
	}

	return attachments, nil
}

// Get All Game Characters
func (r *CatalogRepository) GetAllCharactersCat(ctx context.Context) ([]*CharacterCatalog, error) {
	const q = `
		SELECT id, name, rarity, element, weapon_type
		FROM set_catalog`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var attachments []*CharacterCatalog = make([]*CharacterCatalog, 0)

	for rows.Next() {
		var c CharacterCatalog
		err := rows.Scan(
			&c.ID, &c.Name, &c.Rarity, &c.Element, &c.WeaponType,
		)
		if err != nil {
			return nil, err
		}
		attachments = append(attachments, &c)
	}

	if rows.Err() != nil {
		return nil, rows.Err()
	}

	return attachments, nil
}
