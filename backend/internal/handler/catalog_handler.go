package handler

import (
	"encoding/json"
	"errors"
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
	c, err := h.svc.GetAll(r.Context())
	if err != nil {
		if errors.Is(err, service.ErrNotFound) {
			http.Error(w, "character not found", http.StatusNotFound)
			return
		}
		http.Error(w, "internal error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(c)
}
func (h *CatalogHandler) GetAllCharactersCat(w http.ResponseWriter, r *http.Request) {

}
func (h *CatalogHandler) GetAllowedAttachmentTypes(w http.ResponseWriter, r *http.Request) {

}
