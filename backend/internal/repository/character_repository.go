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
		SELECT COALESCE(c.id, 0), cc.name, cc.rarity, COALESCE(c.level, 1), COALESCE(c.remold, 0),
			cc.element, COALESCE(c.vertebrae, 0), COALESCE(c.enhancement, 0),
			COALESCE(c.max_keys, 7), c.weapon_id, cc.weapon_type, c.id IS NOT NULL AS owned
		FROM character_catalog cc
		LEFT JOIN character c ON c.catalog_id = cc.id
		ORDER BY owned DESC, cc.rarity DESC, c.level DESC, cc.name`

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
		SELECT c.id, cc.name, cc.rarity, c.level, c.remold, cc.element,
			c.vertebrae, c.enhancement, c.max_keys, c.weapon_id, c.weapon_type, 1 AS owned
		FROM character c
		JOIN character_catalog cc ON cc.id = c.catalog_id
		WHERE c.id = ?`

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
		SELECT c.id, cc.name, cc.rarity, c.level, c.remold, cc.element,
			c.vertebrae, c.enhancement, c.max_keys, c.weapon_id, c.weapon_type, 1 AS owned
		FROM character c
		JOIN character_catalog cc ON cc.id = c.catalog_id
		WHERE c.id = ?`

	err := r.db.QueryRowContext(ctx, charQuery, id).Scan(
		&full.Character.ID,
		&full.Character.Name, &full.Character.Rarity, &full.Character.Level, &full.Character.Remold, &full.Character.Element,
		&full.Character.Vertebrae, &full.Character.Enhancement, &full.Character.MaxKeys,
		&full.Character.WeaponID, &full.Character.WeaponType, &full.Character.Owned,
	)
	if err != nil {
		return nil, err
	}

	if full.Character.WeaponID != nil {
		var w model.Weapon
		const weaponQuery = `
			SELECT w.id, wc.name, w.weapon_type, wc.rarity, w.level, w.rank
			FROM weapon w
			JOIN weapon_catalog wc ON wc.id = w.catalog_id
			WHERE w.id = ?`

		err = r.db.QueryRowContext(ctx, weaponQuery, *full.Character.WeaponID).Scan(
			&w.ID, &w.Name, &w.Type, &w.Rarity, &w.Level, &w.Rank,
		)
		if err != nil {
			return nil, err
		}
		full.Weapon = &w

		const attQuery = `
			SELECT s.slot,
				a.id, a.type, a.set_name, a.is_calibrated,
				a.attack, a.health, a.defense, a.crit_rate, a.crit_dmg,
				a.attack_boost, a.health_boost, a.defense_boost
			FROM weapon_attachment wa
			JOIN attachment a ON a.id = wa.attachment_id
			JOIN weapon_type_slot s ON s.weapon_type = wa.weapon_type
								AND s.attachment_type = wa.attachment_type
			WHERE wa.weapon_id = ?
			ORDER BY s.slot`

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
		SELECT k.id, c.id, k.name, k.type, k.cores_cost, ck.key_id IS NOT NULL
		FROM character c
		JOIN key_catalog k ON k.character_catalog_id = c.catalog_id
		LEFT JOIN character_key ck ON ck.character_id = c.id AND ck.key_id = k.id
		WHERE c.id = ?
		ORDER BY k.id`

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
		INSERT INTO character (catalog_id, level, remold, vertebrae, enhancement, max_keys, weapon_id, weapon_type)
		VALUES ((SELECT id FROM character_catalog WHERE name = ?), ?, ?, ?, ?, ?, ?, ?)`

	res, err := r.db.ExecContext(ctx, q,
		c.Name, c.Level, c.Remold, c.Vertebrae, c.Enhancement,
		c.MaxKeys, c.WeaponID, c.WeaponType,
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

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if c.WeaponID != nil && c.TransferFromID != nil {
		res, err := tx.ExecContext(ctx,
			`UPDATE character SET weapon_id = NULL WHERE weapon_id = ? AND id = ? AND id <> ?`,
			*c.WeaponID, *c.TransferFromID, c.ID,
		)
		if err != nil {
			return err
		}
		rows, err := res.RowsAffected()
		if err != nil {
			return err
		}
		if rows == 0 {
			return errors.New("weapon owner changed before transfer")
		}
	}

	const q = `
		UPDATE character
		SET level = ?, remold = ?, vertebrae = ?, enhancement = ?,
		    max_keys = ?, weapon_id = ?, weapon_type = ?
		WHERE id = ?`

	res, err := tx.ExecContext(ctx, q,
		c.Level, c.Remold, c.Vertebrae, c.Enhancement,
		c.MaxKeys, c.WeaponID, c.WeaponType, c.ID,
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
	return tx.Commit()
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
