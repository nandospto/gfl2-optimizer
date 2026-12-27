package repository

import (
	"context"
	"database/sql"
	"errors"
	"gfl2-optimizer-backend/internal/model"
)

type AttachmentRepository struct {
	db *sql.DB
}

func NewAttachmentRepository(db *sql.DB) *AttachmentRepository {
	return &AttachmentRepository{db: db}
}

func (r *AttachmentRepository) GetAll(ctx context.Context) ([]*model.Attachment, error) {
	const q = `
		SELECT id, type, set_name, is_calibrated, attack, health, defense,
			crit_rate, crit_dmg, attack_boost, health_boost, defense_boost
		FROM attachment`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var attachments []*model.Attachment = make([]*model.Attachment, 0)

	for rows.Next() {
		var c model.Attachment
		err := rows.Scan(
			&c.ID, &c.Type, &c.SetName, &c.IsCalibrated, &c.Attack, &c.Health, &c.Defense,
			&c.CritRate, &c.CritDamage, &c.AttackBoost, &c.HealthBoost, &c.DefenseBoost,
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

// PUT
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
