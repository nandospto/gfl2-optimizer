package repository

import (
	"context"
	"database/sql"
	"errors"
	"gfl2-optimizer-backend/internal/model"
)

type AttachmentWithOwner struct {
	model.Attachment
	WeaponID   *int64  `json:"weapon_id"`
	WeaponName *string `json:"weapon_name"`
}

type AttachmentRepository struct {
	db *sql.DB
}

func NewAttachmentRepository(db *sql.DB) *AttachmentRepository {
	return &AttachmentRepository{db: db}
}

func (r *AttachmentRepository) GetAll(ctx context.Context) ([]*AttachmentWithOwner, error) {
	const q = `
		SELECT a.id, a.type, a.set_name, a.is_calibrated, a.attack, a.health, a.defense,
			a.crit_rate, a.crit_dmg, a.attack_boost, a.health_boost, a.defense_boost,
			w.id, wc.name
		FROM attachment a
		LEFT JOIN weapon_attachment wa ON wa.attachment_id = a.id
		LEFT JOIN weapon w ON w.id = wa.weapon_id
		LEFT JOIN weapon_catalog wc ON wc.id = w.catalog_id
		ORDER BY a.id`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	attachments := make([]*AttachmentWithOwner, 0)
	for rows.Next() {
		var c AttachmentWithOwner
		err := rows.Scan(
			&c.ID, &c.Type, &c.SetName, &c.IsCalibrated, &c.Attack, &c.Health, &c.Defense,
			&c.CritRate, &c.CritDamage, &c.AttackBoost, &c.HealthBoost, &c.DefenseBoost,
			&c.WeaponID, &c.WeaponName,
		)
		if err != nil {
			return nil, err
		}
		attachments = append(attachments, &c)
	}
	return attachments, rows.Err()
}

func (r *AttachmentRepository) GetByID(ctx context.Context, id int64) (*model.Attachment, error) {
	const q = `
		SELECT id, type, set_name, is_calibrated, attack, health, defense,
		       crit_rate, crit_dmg, attack_boost, health_boost, defense_boost
		FROM attachment
		WHERE id = ?`

	var c model.Attachment
	err := r.db.QueryRowContext(ctx, q, id).Scan(
		&c.ID, &c.Type, &c.SetName, &c.IsCalibrated, &c.Attack, &c.Health, &c.Defense,
		&c.CritRate, &c.CritDamage, &c.AttackBoost, &c.HealthBoost, &c.DefenseBoost,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (r *AttachmentRepository) Add(ctx context.Context, attachment *model.Attachment) (int64, error) {
	if attachment == nil {
		return 0, errors.New("attachment cannot be nil")
	}

	const q = `
		INSERT INTO attachment (type, set_name, is_calibrated, attack, health, defense,
		                        crit_rate, crit_dmg, attack_boost, health_boost, defense_boost)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

	result, err := r.db.ExecContext(ctx, q,
		attachment.Type, attachment.SetName, attachment.IsCalibrated, attachment.Attack, attachment.Health, attachment.Defense,
		attachment.CritRate, attachment.CritDamage, attachment.AttackBoost, attachment.HealthBoost, attachment.DefenseBoost,
	)
	if err != nil {
		return 0, err
	}
	return result.LastInsertId()
}

func (r *AttachmentRepository) Update(ctx context.Context, attachment *model.Attachment) (int64, error) {
	if attachment == nil {
		return 0, errors.New("attachment cannot be nil")
	}

	const q = `
		UPDATE attachment
		SET type = ?, set_name = ?, is_calibrated = ?, attack = ?, health = ?, defense = ?,
		    crit_rate = ?, crit_dmg = ?, attack_boost = ?, health_boost = ?, defense_boost = ?
		WHERE id = ?`

	result, err := r.db.ExecContext(ctx, q,
		attachment.Type, attachment.SetName, attachment.IsCalibrated, attachment.Attack, attachment.Health, attachment.Defense,
		attachment.CritRate, attachment.CritDamage, attachment.AttackBoost, attachment.HealthBoost, attachment.DefenseBoost,
		attachment.ID,
	)
	if err != nil {
		return 0, err
	}
	return result.RowsAffected()
}

func (r *AttachmentRepository) Delete(ctx context.Context, id int64) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM attachment WHERE id = ?`, id)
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
