package repository

import (
	"context"
	"database/sql"
	"gfl2-optimizer-backend/internal/model"
)

type CharacterRepository struct {
	db *sql.DB
}

func NewCharacterRepository(db *sql.DB) *CharacterRepository {
	return &CharacterRepository{db: db}
}

func (r *CharacterRepository) GetAll(ctx context.Context) ([]*model.Character, error) {
	const q = `
		SELECT id, name, rarity, level, remold, element,
		       vertebrae, enhancement, max_keys, weapon_id, weapon_type
		FROM character`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var characters []*model.Character = make([]*model.Character, 0)

	if rows.Err() != nil {
		return nil, rows.Err()
	}

	for rows.Next() {
		var c model.Character
		err := rows.Scan(
			&c.ID, &c.Name, &c.Rarity, &c.Level, &c.Remold, &c.Element,
			&c.Vertebrae, &c.Enhancement, &c.MaxKeys, &c.WeaponID, &c.WeaponType,
		)
		if err != nil {
			return nil, err
		}
		characters = append(characters, &c)
	}

	return characters, nil
}

func (r *CharacterRepository) GetByID(ctx context.Context, id int64) (*model.Character, error) {
	const q = `
		SELECT id, name, rarity, level, remold, element,
		       vertebrae, enhancement, max_keys, weapon_id, weapon_type
		FROM character
		WHERE id = ?`

	var c model.Character
	err := r.db.QueryRowContext(ctx, q, id).Scan(
		&c.ID, &c.Name, &c.Rarity, &c.Level, &c.Remold, &c.Element,
		&c.Vertebrae, &c.Enhancement, &c.MaxKeys, &c.WeaponID, &c.WeaponType,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}
