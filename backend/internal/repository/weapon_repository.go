package repository

import (
	"context"
	"database/sql"
	"gfl2-optimizer-backend/internal/model"
)

type WeaponRepository struct {
	db *sql.DB
}

func NewWeaponRepository(db *sql.DB) *WeaponRepository {
	return &WeaponRepository{db: db}
}

func (r *WeaponRepository) GetAll(ctx context.Context) ([]*model.Weapon, error) {
	const q = `
		SELECT id, name, rarity, level, type, rank
		FROM weapon`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var weapons []*model.Weapon = make([]*model.Weapon, 0)

	for rows.Next() {
		var c model.Weapon
		err := rows.Scan(
			&c.ID, &c.Name, &c.Rarity, &c.Level, &c.Type, &c.Rank,
		)
		if err != nil {
			return nil, err
		}
		weapons = append(weapons, &c)
	}

	if rows.Err() != nil {
		return nil, rows.Err()
	}

	return weapons, nil
}

func (r *WeaponRepository) GetByID(ctx context.Context, id int64) (*model.Weapon, error) {
	const q = `
			SELECT id, name, rarity, level, type, rank
			FROM weapon
		WHERE id = ?`

	var c model.Weapon
	err := r.db.QueryRowContext(ctx, q, id).Scan(
		&c.ID, &c.Name, &c.Rarity, &c.Level, &c.Type, &c.Rank,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}
