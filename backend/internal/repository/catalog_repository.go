package repository

import (
	"context"
	"database/sql"
)

type SetCatalog struct {
	Name   string `json:"name"`
	Effect string `json:"effect"`
}

type WeaponCatalog struct {
	Name   string `json:"name"`
	Rarity string `json:"rarity"`
	Type   string `json:"type"`
	Attack int64  `json:"attack"`
}

type CharacterCatalog struct {
	Name       string `json:"name"`
	Rarity     string `json:"rarity"`
	Element    string `json:"element"`
	WeaponType string `json:"weapon_type"`
}

type AllowedAttachmentType struct {
	WeaponType     string `json:"weapon_type"`
	AttachmentType string `json:"attachment_type"`
}

type CatalogRepository struct {
	db *sql.DB
}

func NewCatalogRepository(db *sql.DB) *CatalogRepository {
	return &CatalogRepository{db: db}
}

func (r *CatalogRepository) GetAllSets(ctx context.Context) ([]*SetCatalog, error) {
	const q = `SELECT name, effect FROM set_catalog ORDER BY name`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	sets := make([]*SetCatalog, 0)
	for rows.Next() {
		var c SetCatalog
		if err := rows.Scan(&c.Name, &c.Effect); err != nil {
			return nil, err
		}
		sets = append(sets, &c)
	}
	return sets, rows.Err()
}

func (r *CatalogRepository) GetAllWeaponsCat(ctx context.Context) ([]*WeaponCatalog, error) {
	const q = `SELECT name, rarity, weapon_type, COALESCE(attack, 0) FROM weapon_catalog ORDER BY rarity DESC, name`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	weapons := make([]*WeaponCatalog, 0)
	for rows.Next() {
		var c WeaponCatalog
		if err := rows.Scan(&c.Name, &c.Rarity, &c.Type, &c.Attack); err != nil {
			return nil, err
		}
		weapons = append(weapons, &c)
	}
	return weapons, rows.Err()
}

func (r *CatalogRepository) GetAllCharactersCat(ctx context.Context) ([]*CharacterCatalog, error) {
	const q = `SELECT name, rarity, element, weapon_type FROM character_catalog ORDER BY name`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	chars := make([]*CharacterCatalog, 0)
	for rows.Next() {
		var c CharacterCatalog
		if err := rows.Scan(&c.Name, &c.Rarity, &c.Element, &c.WeaponType); err != nil {
			return nil, err
		}
		chars = append(chars, &c)
	}
	return chars, rows.Err()
}

func (r *CatalogRepository) GetAllowedAttachmentTypes(ctx context.Context) ([]*AllowedAttachmentType, error) {
	const q = `SELECT weapon_type, attachment_type FROM weapon_type_slot ORDER BY weapon_type, slot`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	allowed := make([]*AllowedAttachmentType, 0)
	for rows.Next() {
		var a AllowedAttachmentType
		if err := rows.Scan(&a.WeaponType, &a.AttachmentType); err != nil {
			return nil, err
		}
		allowed = append(allowed, &a)
	}
	return allowed, rows.Err()
}
