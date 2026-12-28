package service

import (
	"context"
	"database/sql"
	"errors"
	"gfl2-optimizer-backend/internal/model"
	"gfl2-optimizer-backend/internal/repository"
)

type AttachmentService struct {
	repo *repository.AttachmentRepository
}

func NewAttachmentService(repo *repository.AttachmentRepository) *AttachmentService {
	return &AttachmentService{repo: repo}
}

func (s *AttachmentService) GetAll(ctx context.Context) ([]*repository.AttachmentWithOwner, error) {
	c, err := s.repo.GetAll(ctx)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}

func (s *AttachmentService) GetByID(ctx context.Context, id int64) (*model.Attachment, error) {
	c, err := s.repo.GetByID(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, err
	}
	return c, nil
}
