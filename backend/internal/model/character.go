package model

type Character struct {
	ID             int64  `json:"id"`
	Name           string `json:"name"`
	Rarity         string `json:"rarity"`
	Level          int    `json:"level"`
	Remold         int    `json:"remold"`
	Element        string `json:"element"`
	Vertebrae      int    `json:"vertebrae"`
	Enhancement    int    `json:"enhancement"`
	MaxKeys        int    `json:"max_keys"`
	WeaponID       *int64 `json:"weapon_id"`
	TransferFromID *int64 `json:"transfer_from_id,omitempty"`
	WeaponType     string `json:"weapon_type"`
	Owned          int    `json:"owned"`
}

type EquippedAttachment struct {
	Slot int `json:"slot"`
	Attachment
}

type CharacterKey struct {
	ID          int    `json:"id"`
	CharacterID int    `json:"character_id"`
	Name        string `json:"name"`
	Type        string `json:"type"`
	CoresCost   int    `json:"cores_cost"`
	Unlocked    bool   `json:"unlocked"`
}

type FullChar struct {
	Character   Character            `json:"character"`
	Weapon      *Weapon              `json:"weapon"`      // Ponteiro para serializar como `null` se desarmada
	Attachments []EquippedAttachment `json:"attachments"` // Slice para serializar como `[]`
	Keys        []CharacterKey       `json:"keys"`        // Slice para serializar como `[]`
}
