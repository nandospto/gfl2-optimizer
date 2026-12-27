package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"gfl2-optimizer-backend/internal/service"
)

type WeaponHandler struct {
	svc *service.CharacterService
}

func NewWeaponHandler(svc *service.CharacterService) *WeaponHandler {
	return &WeaponHandler{svc: svc}
}

func (h *WeaponHandler) GetAll(w http.ResponseWriter, r *http.Request) {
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

func (h *WeaponHandler) GetByID(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil || id <= 0 {
		http.Error(w, "invalid id", http.StatusBadRequest)
		return
	}

	c, err := h.svc.GetByID(r.Context(), id)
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
