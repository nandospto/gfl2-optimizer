package model

type Attachment struct {
	ID           int64   `json:"id"`
	Type         string  `json:"type"`
	SetName      string  `json:"set_name"`
	IsCalibrated bool    `json:"is_calibrated"`
	Attack       float64 `json:"attack"`
	Health       float64 `json:"health"`
	Defense      float64 `json:"defense"`
	CritRate     float64 `json:"crit_rate"`
	CritDamage   float64 `json:"crit_damage"`
	AttackBoost  float64 `json:"attack_boost"`
	HealthBoost  float64 `json:"health_boost"`
	DefenseBoost float64 `json:"defense_boost"`
}
