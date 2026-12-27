package repository

import (
	"context"
	"database/sql"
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
			crit_rate, crit_damage, attack_boost, health_boost, defense_boost
		FROM attachment
		WHERE id = ?`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var attachments []*model.Attachment = make([]*model.Attachment, 0)

	if rows.Err() != nil {
		return nil, rows.Err()
	}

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

	return attachments, nil
}

func (r *AttachmentRepository) GetByID(ctx context.Context, id int64) (*model.Attachment, error) {
	const q = `
		SELECT id, type, set_name, is_calibrated, attack, health, defense,
			crit_rate, crit_damage, attack_boost, health_boost, defense_boost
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
