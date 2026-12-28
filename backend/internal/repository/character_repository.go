package repository

import (
	"context"
	"database/sql"
	"errors"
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
		       vertebrae, enhancement, max_keys, weapon_id, weapon_type, owned
		FROM character
		ORDER BY rarity DESC, level DESC, name`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	characters := make([]*model.Character, 0)
	for rows.Next() {
		var c model.Character
		err := rows.Scan(
			&c.ID, &c.Name, &c.Rarity, &c.Level, &c.Remold, &c.Element,
			&c.Vertebrae, &c.Enhancement, &c.MaxKeys, &c.WeaponID, &c.WeaponType, &c.Owned,
		)
		if err != nil {
			return nil, err
		}
		characters = append(characters, &c)
	}
	return characters, rows.Err()
}

func (r *CharacterRepository) GetByID(ctx context.Context, id int64) (*model.Character, error) {
	const q = `
		SELECT id, name, rarity, level, remold, element,
		       vertebrae, enhancement, max_keys, weapon_id, weapon_type, owned
		FROM character
		WHERE id = ?`

	var c model.Character
	err := r.db.QueryRowContext(ctx, q, id).Scan(
		&c.ID, &c.Name, &c.Rarity, &c.Level, &c.Remold, &c.Element,
		&c.Vertebrae, &c.Enhancement, &c.MaxKeys, &c.WeaponID, &c.WeaponType, &c.Owned,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *CharacterRepository) GetFullByID(ctx context.Context, id int64) (*model.FullChar, error) {
	full := &model.FullChar{
		Attachments: make([]model.EquippedAttachment, 0),
		Keys:        make([]model.CharacterKey, 0),
	}

	const charQuery = `
		SELECT id, name, rarity, level, remold, element,
		       vertebrae, enhancement, max_keys, weapon_id, weapon_type, owned
		FROM character
		WHERE id = ?`

	err := r.db.QueryRowContext(ctx, charQuery, id).Scan(
		&full.Character.ID, &full.Character.Name, &full.Character.Rarity,
		&full.Character.Level, &full.Character.Remold, &full.Character.Element,
		&full.Character.Vertebrae, &full.Character.Enhancement, &full.Character.MaxKeys,
		&full.Character.WeaponID, &full.Character.WeaponType, &full.Character.Owned,
	)
	if err != nil {
		return nil, err
	}

	if full.Character.WeaponID != nil {
		var w model.Weapon
		const weaponQuery = `
			SELECT id, name, type, rarity, level, rank
			FROM weapon
			WHERE id = ?`

		err = r.db.QueryRowContext(ctx, weaponQuery, *full.Character.WeaponID).Scan(
			&w.ID, &w.Name, &w.Type, &w.Rarity, &w.Level, &w.Rank,
		)
		if err != nil {
			return nil, err
		}
		full.Weapon = &w

		const attQuery = `
			SELECT wa.slot,
			       a.id, a.type, a.set_name, a.is_calibrated,
			       a.attack, a.health, a.defense, a.crit_rate, a.crit_dmg,
			       a.attack_boost, a.health_boost, a.defense_boost
			FROM weapon_attachment wa
			JOIN attachment a ON a.id = wa.attachment_id
			WHERE wa.weapon_id = ?
			ORDER BY wa.slot`

		attRows, err := r.db.QueryContext(ctx, attQuery, w.ID)
		if err != nil {
			return nil, err
		}
		defer attRows.Close()

		for attRows.Next() {
			var att model.EquippedAttachment
			err := attRows.Scan(
				&att.Slot,
				&att.ID, &att.Type, &att.SetName, &att.IsCalibrated,
				&att.Attack, &att.Health, &att.Defense, &att.CritRate, &att.CritDamage,
				&att.AttackBoost, &att.HealthBoost, &att.DefenseBoost,
			)
			if err != nil {
				return nil, err
			}
			full.Attachments = append(full.Attachments, att)
		}
		if err := attRows.Err(); err != nil {
			return nil, err
		}
	}

	const keysQuery = `
		SELECT id, character_id, name, type, cores_cost, unlocked
		FROM character_keys
		WHERE character_id = ?
		ORDER BY id`

	keyRows, err := r.db.QueryContext(ctx, keysQuery, id)
	if err != nil {
		return nil, err
	}
	defer keyRows.Close()

	for keyRows.Next() {
		var k model.CharacterKey
		err := keyRows.Scan(
			&k.ID, &k.CharacterID, &k.Name, &k.Type, &k.CoresCost, &k.Unlocked,
		)
		if err != nil {
			return nil, err
		}
		full.Keys = append(full.Keys, k)
	}
	if err := keyRows.Err(); err != nil {
		return nil, err
	}

	return full, nil
}

func (r *CharacterRepository) Add(ctx context.Context, c *model.Character) (int64, error) {
	if c == nil {
		return 0, errors.New("character cannot be nil")
	}

	const q = `
		INSERT INTO character (name, rarity, level, remold, element,
		                       vertebrae, enhancement, max_keys, weapon_id, weapon_type, owned)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

	res, err := r.db.ExecContext(ctx, q,
		c.Name, c.Rarity, c.Level, c.Remold, c.Element,
		c.Vertebrae, c.Enhancement, c.MaxKeys, c.WeaponID, c.WeaponType, c.Owned,
	)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

func (r *CharacterRepository) Update(ctx context.Context, c *model.Character) error {
	if c == nil {
		return errors.New("character cannot be nil")
	}

	const q = `
		UPDATE character
		SET name = ?, rarity = ?, level = ?, remold = ?, element = ?,
		    vertebrae = ?, enhancement = ?, max_keys = ?, weapon_id = ?, weapon_type = ?, owned = ?
		WHERE id = ?`

	res, err := r.db.ExecContext(ctx, q,
		c.Name, c.Rarity, c.Level, c.Remold, c.Element,
		c.Vertebrae, c.Enhancement, c.MaxKeys, c.WeaponID, c.WeaponType, c.Owned, c.ID,
	)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (r *CharacterRepository) Delete(ctx context.Context, id int64) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM character WHERE id = ?`, id)
	if err != nil {
		return err
	}
	rows, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if rows == 0 {
		return sql.ErrNoRows
	}
	return nil
}
