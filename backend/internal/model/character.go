package model

type Character struct {
	ID          int64  `json:"id"`
	Name        string `json:"name"`
	Rarity      string `json:"rarity"`
	Level       int    `json:"level"`
	Remold      int    `json:"remold"`
	Element     string `json:"element"`
	Vertebrae   int    `json:"vertebrae"`
	Enhancement int    `json:"enhancement"`
	MaxKeys     int    `json:"max_keys"`
	WeaponID    *int64 `json:"weapon_id"`
	WeaponType  string `json:"weapon_type"`
}
