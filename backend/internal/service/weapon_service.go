package service

import (
	"context"
	"database/sql"
	"errors"
	"gfl2-optimizer-backend/internal/model"
	"gfl2-optimizer-backend/internal/repository"
)

type WeaponService struct {
	repo *repository.WeaponRepository
}

func NewWeaponService(repo *repository.WeaponRepository) *WeaponService {
	return &WeaponService{repo: repo}
}

func (s *WeaponService) GetAll(ctx context.Context) ([]*model.Weapon, error) {
	c, err := s.repo.GetAll(ctx)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}

func (s *WeaponService) GetByID(ctx context.Context, id int64) (*model.Weapon, error) {
	c, err := s.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}
