package repository

import (
	"context"
	"database/sql"
	"errors"
)

type InventoryItem struct {
	ID       int64  `json:"id"`
	Name     string `json:"name"`
	Category string `json:"category"`
	Quantity int64  `json:"quantity"`
}

type InventoryRepository struct {
	db *sql.DB
}

func NewInventoryRepository(db *sql.DB) *InventoryRepository {
	return &InventoryRepository{db: db}
}

func (r *InventoryRepository) GetAll(ctx context.Context) ([]*InventoryItem, error) {
	const q = `SELECT id, name, category, quantity FROM inventory ORDER BY category, name`

	rows, err := r.db.QueryContext(ctx, q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	items := make([]*InventoryItem, 0)
	for rows.Next() {
		var item InventoryItem
		if err := rows.Scan(&item.ID, &item.Name, &item.Category, &item.Quantity); err != nil {
			return nil, err
		}
		items = append(items, &item)
	}
	return items, rows.Err()
}

func (r *InventoryRepository) Add(ctx context.Context, item *InventoryItem) (int64, error) {
	if item == nil {
		return 0, errors.New("inventory item cannot be nil")
	}

	const q = `INSERT INTO inventory (name, category, quantity) VALUES (?, ?, ?)`
	res, err := r.db.ExecContext(ctx, q, item.Name, item.Category, item.Quantity)
	if err != nil {
		return 0, err
	}
	return res.LastInsertId()
}

func (r *InventoryRepository) Update(ctx context.Context, item *InventoryItem) error {
	if item == nil {
		return errors.New("inventory item cannot be nil")
	}

	const q = `UPDATE inventory SET name = ?, category = ?, quantity = ? WHERE id = ?`
	res, err := r.db.ExecContext(ctx, q, item.Name, item.Category, item.Quantity, item.ID)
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

func (r *InventoryRepository) Delete(ctx context.Context, id int64) error {
	res, err := r.db.ExecContext(ctx, `DELETE FROM inventory WHERE id = ?`, id)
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
