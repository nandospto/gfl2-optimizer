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
		       vertebrae, enhancement, max_keys, weapon_id, weapon_type, owned
		FROM character`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var characters []*model.Character = make([]*model.Character, 0)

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

	if rows.Err() != nil {
		return nil, rows.Err()
	}

	return characters, nil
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
	// Inicializa a struct com slices vazios (para retornar [] no JSON em vez de null)
	full := &model.FullChar{
		Attachments: make([]model.EquippedAttachment, 0),
		Keys:        make([]model.CharacterKey, 0),
	}

	// 1. Busca os dados da personagem
	const charQuery = `
		SELECT
			id, name, rarity, level, remold, element,
			vertebrae, enhancement, max_keys, weapon_id, weapon_type
		FROM character
		WHERE id = ?
	`
	err := r.db.QueryRowContext(ctx, charQuery, id).Scan(
		&full.Character.ID, &full.Character.Name, &full.Character.Rarity,
		&full.Character.Level, &full.Character.Remold, &full.Character.Element,
		&full.Character.Vertebrae, &full.Character.Enhancement, &full.Character.MaxKeys,
		&full.Character.WeaponID, &full.Character.WeaponType,
	)
	if err != nil {
		return nil, err // Retorna sql.ErrNoRows se o ID não existir
	}

	// 2. Se houver arma equipada (weapon_id != nil), busca a arma e seus attachments
	if full.Character.WeaponID != nil {
		var w model.Weapon
		const weaponQuery = `
			SELECT id, name, type, rarity, level, rank
			FROM weapon
			WHERE id = ?
		`
		err = r.db.QueryRowContext(ctx, weaponQuery, *full.Character.WeaponID).Scan(
			&w.ID, &w.Name, &w.Type, &w.Rarity, &w.Level, &w.Rank,
		)
		if err != nil {
			return nil, err
		}
		full.Weapon = &w

		// 2b. Busca os attachments equipados na arma (ordenados por slot)
		const attQuery = `
			SELECT
				wa.slot,
				a.id, a.type, a.set_name, a.is_calibrated,
				a.attack, a.health, a.defense, a.crit_rate, a.crit_dmg,
				a.attack_boost, a.health_boost, a.defense_boost
			FROM weapon_attachment wa
			JOIN attachment a ON a.id = wa.attachment_id
			WHERE wa.weapon_id = ?
			ORDER BY wa.slot
		`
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

	// 3. Busca as keys da personagem
	const keysQuery = `
		SELECT id, character_id, name, type, cores_cost, unlocked
		FROM character_keys
		WHERE character_id = ?
		ORDER BY id
	`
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

// Update
func (r *CharacterRepository) Update(ctx context.Context, c *model.Character) error {
	if c == nil {
		return nil
	}

	const q = `
		UPDATE character
		SET name = ?, rarity = ?, level = ?, remold = ?, element = ?,
		    vertebrae = ?, enhancement = ?, max_keys = ?, weapon_id = ?, weapon_type = ?
		WHERE id = ?`

	_, err := r.db.ExecContext(ctx, q, c.Name, c.Rarity, c.Level, c.Remold, c.Element,
		c.Vertebrae, c.Enhancement, c.MaxKeys, c.WeaponID, c.WeaponType, c.ID)

	if err != nil {
		return err
	}
	return nil
}
