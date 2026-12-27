package model

type Weapon struct {
	ID     int64  `json:"id"`
	Name   string `json:"name"`
	Rarity string `json:"rarity"`
	Level  int    `json:"level"`
	Type   string `json:"type"`
	Rank   int    `json:"rank"`
}
