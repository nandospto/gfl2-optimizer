package repository

import (
	"context"
	"database/sql"
	"errors"
	"gfl2-optimizer-backend/internal/model"
)

type WeaponRepository struct {
	db *sql.DB
}

func NewWeaponRepository(db *sql.DB) *WeaponRepository {
	return &WeaponRepository{db: db}
}

func (r *WeaponRepository) GetAll(ctx context.Context) ([]*model.FullWeapon, error) {
	const q = `
		SELECT w.id, wc.name, wc.rarity, w.level, w.weapon_type, w.rank, c.id, cc.name
		FROM weapon w
		JOIN weapon_catalog wc ON wc.id = w.catalog_id
		LEFT JOIN character c ON c.weapon_id = w.id
		LEFT JOIN character_catalog cc ON cc.id = c.catalog_id
		ORDER BY wc.rarity DESC, w.level DESC, w.id`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	weapons := make([]*model.FullWeapon, 0)
	for rows.Next() {
		fw := &model.FullWeapon{
			Attachments: make([]model.EquippedAttachment, 0),
		}
		err := rows.Scan(
			&fw.ID, &fw.Name, &fw.Rarity, &fw.Level, &fw.Type, &fw.Rank,
			&fw.EquippedByID, &fw.EquippedByName,
		)
		if err != nil {
			return nil, err
		}
		weapons = append(weapons, fw)
	}
	return weapons, rows.Err()
}

func (r *WeaponRepository) GetByID(ctx context.Context, id int64) (*model.Weapon, error) {
	const q = `
		SELECT w.id, wc.name, wc.rarity, w.level, w.weapon_type, w.rank
		FROM weapon w
		JOIN weapon_catalog wc ON wc.id = w.catalog_id
		WHERE w.id = ?`

	var w model.Weapon
	err := r.db.QueryRowContext(ctx, q, id).Scan(
		&w.ID, &w.Name, &w.Rarity, &w.Level, &w.Type, &w.Rank,
	)
	if err != nil {
		return nil, err
	}
	return &w, nil
}

func (r *WeaponRepository) GetFullByID(ctx context.Context, id int64) (*model.FullWeapon, error) {
	fw := &model.FullWeapon{
		Attachments: make([]model.EquippedAttachment, 0),
	}

	const q = `
		SELECT w.id, wc.name, wc.rarity, w.level, w.weapon_type, w.rank, c.id, cc.name
		FROM weapon w
		JOIN weapon_catalog wc ON wc.id = w.catalog_id
		LEFT JOIN character c ON c.weapon_id = w.id
		LEFT JOIN character_catalog cc ON cc.id = c.catalog_id
		WHERE w.id = ?`

	err := r.db.QueryRowContext(ctx, q, id).Scan(
		&fw.ID, &fw.Name, &fw.Rarity, &fw.Level, &fw.Type, &fw.Rank,
		&fw.EquippedByID, &fw.EquippedByName,
	)
	if err != nil {
		return nil, err
	}

	const attQ = `
		SELECT wts.slot,
			a.id, a.type, a.set_name, a.is_calibrated,
			a.attack, a.health, a.defense, a.crit_rate, a.crit_dmg,
			a.attack_boost, a.health_boost, a.defense_boost
		FROM weapon_attachment wa
		JOIN weapon_type_slot wts
		ON wts.weapon_type = wa.weapon_type
		AND wts.attachment_type = wa.attachment_type
		JOIN attachment a ON a.id = wa.attachment_id
		WHERE wa.weapon_id = ?
		ORDER BY wts.slot;
`

	rows, err := r.db.QueryContext(ctx, attQ, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	for rows.Next() {
		var att model.EquippedAttachment
		err := rows.Scan(
			&att.Slot,
			&att.ID, &att.Type, &att.SetName, &att.IsCalibrated,
			&att.Attack, &att.Health, &att.Defense, &att.CritRate, &att.CritDamage,
			&att.AttackBoost, &att.HealthBoost, &att.DefenseBoost,
		)
		if err != nil {
			return nil, err
		}
		fw.Attachments = append(fw.Attachments, att)
	}
	return fw, rows.Err()
}

func (r *WeaponRepository) Add(ctx context.Context, input *model.WeaponCreateInput) (int64, error) {
	if input == nil {
		return 0, errors.New("weapon input cannot be nil")
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	const insertWeapon = `
		INSERT INTO weapon (catalog_id, weapon_type, level, rank)
		SELECT id, weapon_type, ?, ?
		FROM weapon_catalog
		WHERE name = ?`

	res, err := tx.ExecContext(ctx, insertWeapon, input.Level, input.Rank, input.Name)
	if err != nil {
		return 0, err
	}

	rows, err := res.RowsAffected()
	if err != nil {
		return 0, err
	}
	if rows == 0 {
		return 0, sql.ErrNoRows // arma não existe em weapon_catalog
	}

	weaponID, err := res.LastInsertId()
	if err != nil {
		return 0, err
	}

	// Se quiser manter attachments opcionais no POST, valide weapon_type antes de inserir
	// (no schema atual, weapon_attachment usa weapon_type + attachment_type, não coluna slot)
	if err := tx.Commit(); err != nil {
		return 0, err
	}
	return weaponID, nil
}

func (r *WeaponRepository) Update(ctx context.Context, input *model.WeaponUpsertInput) error {
	if input == nil {
		return errors.New("weapon input cannot be nil")
	}

	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Remove vínculos antigos antes de atualizar a arma (evita erro no trigger se o tipo mudar)
	if _, err := tx.ExecContext(ctx, `DELETE FROM weapon_attachment WHERE weapon_id = ?`, input.ID); err != nil {
		return err
	}

	const updateWeapon = `
		UPDATE weapon
		SET catalog_id = (SELECT id FROM weapon_catalog WHERE name = ?), weapon_type = ?, level = ?, rank = ?
		WHERE id = ?`

	res, err := tx.ExecContext(ctx, updateWeapon,
		input.Name, input.Type, input.Level, input.Rank, input.ID,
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

	const insertSlot = `
		INSERT INTO weapon_attachment (weapon_id, weapon_type, attachment_id, attachment_type)
		VALUES (?, ?, ?, ?)`

	for _, slot := range input.Attachments {
		if slot.AttachmentID == 0 {
			continue
		}
		if _, err := tx.ExecContext(ctx, insertSlot, input.ID, slot.Slot, slot.AttachmentID, slot.AttachmentType); err != nil {
			return err
		}
	}

	return tx.Commit()
}

func (r *WeaponRepository) Delete(ctx context.Context, id int64) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM weapon WHERE id = ?`, id)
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
