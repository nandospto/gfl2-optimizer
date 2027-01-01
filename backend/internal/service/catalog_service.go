package service

import (
	"context"
	"database/sql"
	"errors"
	"gfl2-optimizer-backend/internal/model"
	"gfl2-optimizer-backend/internal/repository"
)

type CatalogService struct {
	repo *repository.CatalogRepository
}

func NewCatalogService(repo *repository.CatalogRepository) *CatalogService {
	return &CatalogService{repo: repo}
}

func (s *CatalogService) GetAll(ctx context.Context) ([]*model.WeaponCatalog, error) {
	c, err := s.repo.GetAllWeaponsCat(ctx)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}
