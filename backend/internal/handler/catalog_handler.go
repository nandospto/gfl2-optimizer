package handler

import (
	"gfl2-optimizer-backend/internal/service"
	"net/http"
)

type CatalogHandler struct {
	svc *service.CatalogService
}

func NewCatalogHandler(svc *service.CatalogService) *CatalogHandler {
	return &CatalogHandler{svc: svc}
}

func (h *CatalogHandler) GetAllSets(w http.ResponseWriter, r *http.Request) {

}
func (h *CatalogHandler) GetAllWeaponsCat(w http.ResponseWriter, r *http.Request) {

}
func (h *CatalogHandler) GetAllCharactersCat(w http.ResponseWriter, r *http.Request) {

}
func (h *CatalogHandler) GetAllowedAttachmentTypes(w http.ResponseWriter, r *http.Request) {

}
