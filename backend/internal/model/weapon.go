package model

type Weapon struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Rarity string `json:"rarity"`
	Level  int    `json:"level"`
	Type   string `json:"type"`
	Rank   int    `json:"rank"`
}

type WeaponSlotInput struct {
	Slot           int    `json:"slot"`
	AttachmentID   int64  `json:"attachment_id"`
	AttachmentType string `json:"attachment_type"`
}

type WeaponUpsertInput struct {
	Weapon
	Attachments []WeaponSlotInput `json:"attachments"`
}

type FullWeapon struct {
	Weapon
	EquippedByID   *int64               `json:"equipped_by_id"`
	EquippedByName *string              `json:"equipped_by_name"`
	Attachments    []EquippedAttachment `json:"attachments"`
}

type WeaponCatalog struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Rarity string `json:"rarity"`
	Type   string `json:"type"`
	Attack int    `json:"attack"`
}

type WeaponCreateInput struct {
	Name        string            `json:"name"`
	Level       int               `json:"level"`
	Rank        int               `json:"rank"`
	Attachments []WeaponSlotInput `json:"attachments,omitempty"`
}
