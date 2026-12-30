package service

import (
	"context"
	"database/sql"
	"errors"
	"gfl2-optimizer-backend/internal/model"
	"gfl2-optimizer-backend/internal/repository"
)

var ErrNotFound = errors.New("not found")

type CharacterService struct {
	repo *repository.CharacterRepository
}

func NewCharacterService(repo *repository.CharacterRepository) *CharacterService {
	return &CharacterService{repo: repo}
}

func (s *CharacterService) GetAll(ctx context.Context) ([]*model.Character, error) {
	c, err := s.repo.GetAll(ctx)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}

func (s *CharacterService) GetByID(ctx context.Context, id int64) (*model.Character, error) {
	c, err := s.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}

func (s *CharacterService) GetFullByID(ctx context.Context, id int64) (*model.FullChar, error) {
	c, err := s.repo.GetFullByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}

func (s *CharacterService) Add(ctx context.Context, char *model.Character) (*model.FullChar, error) {
	if char == nil {
		return nil, errors.New("character cannot be nil")
	}

	id, err := s.repo.Add(ctx, char)
	if err != nil {
		return nil, err
	}

	return s.repo.GetFullByID(ctx, id)
}

func (s *CharacterService) Update(ctx context.Context, char *model.Character) (*model.FullChar, error) {
	if char == nil {
		return nil, errors.New("character cannot be nil")
	}

	if err := s.repo.Update(ctx, char); err != nil {
		return nil, err
	}

	return s.repo.GetFullByID(ctx, char.ID)
}
