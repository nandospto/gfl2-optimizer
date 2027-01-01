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

func (s *WeaponService) GetFullByID(ctx context.Context, id int64) (*model.FullWeapon, error) {
	c, err := s.repo.GetFullByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}

func (s *WeaponService) GetAll(ctx context.Context) ([]*model.FullWeapon, error) {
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

func (s *WeaponService) Add(ctx context.Context, weapon *model.WeaponCreateInput) (*model.FullWeapon, error) {
	if weapon == nil {
		return nil, errors.New("weapon cannot be nil")
	}
	wep := model.WeaponCreateInput{
		Name:        weapon.Name,
		Level:       weapon.Level,
		Rank:        weapon.Rank,
		Attachments: make([]model.WeaponSlotInput, 0),
	}

	id, err := s.repo.Add(ctx, &wep)
	if err != nil {
		return nil, err
	}

	return s.repo.GetFullByID(ctx, id)
}

func (s *WeaponService) Update(ctx context.Context, weapon *model.WeaponUpsertInput) (*model.FullWeapon, error) {
	if weapon == nil {
		return nil, errors.New("Weapon cannot be nil")
	}

	if err := s.repo.Update(ctx, weapon); err != nil {
		return nil, err
	}

	return s.repo.GetFullByID(ctx, weapon.ID)
}

func (s *WeaponService) Delete(ctx context.Context, weapon *model.Weapon) (*model.Weapon, error) {
	return nil, nil
}
