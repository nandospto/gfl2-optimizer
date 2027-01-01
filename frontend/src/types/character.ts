export type ElementType =
  | "Burn"
  | "Freeze"
  | "Electric"
  | "Physical"
  | "Corrosion"
  | "Hydro"
  | "Omni";

export type WeaponType =
  | "Assault Rifle"
  | "Handgun"
  | "Shotgun"
  | "Submachine Gun"
  | "Blade"
  | "Rifle"
  | "Machine Gun";

export type AttachmentType =
  | "Muzzle"
  | "Underbarrel"
  | "Sight"
  | "Foregrip"
  | "Bipod"
  | "Latch"
  | "Link"
  | "Edge"
  | "Adjuster";

export type Rarity = "4" | "5";

export type KeyType = "Fixed" | "Common" | "Expansion";

export interface Character {
  id: number;
  name: string;
  rarity: Rarity;
  level: number;
  remold: number;
  element: ElementType;
  vertebrae: number;
  enhancement: number;
  max_keys: 7 | 8;
  weapon_id: number | null;
  weapon_type: WeaponType;
  owned: number;
}

export interface Weapon extends WeaponCatalogue {
  id: number;
  level: number;
  rank: number;
}

export interface WeaponCatalogue {
  name: string;
  rarity: Rarity;
  type: WeaponType;
  attack: number;
}

export interface Attachment {
  id: number;
  type: AttachmentType;
  set_name: string;
  is_calibrated: boolean; // No SQLite é INTEGER (0 ou 1)
  attack: number;
  health: number;
  defense: number;
  crit_rate: number;
  crit_dmg: number;
  attack_boost: number;
  health_boost: number;
  defense_boost: number;
}

export interface EquippedAttachment extends Attachment {
  slot: 1 | 2 | 3 | 4;
}

export interface CharacterKey {
  id: number;
  character_id: number;
  name: string;
  type: KeyType;
  cores_cost: number;
  unlocked: boolean; // No SQLite é INTEGER (0 ou 1)
}

export interface FullChar {
  character: Character;
  weapon: Weapon | null;
  attachments: EquippedAttachment[]; // Até 4 slots vindos de weapon_attachment
  keys: CharacterKey[];              // Keys vindas de character_keys
}

export interface FullWeapon extends Weapon {
  equipped_by_id: number | null;
  equipped_by_name: string | null;
  attachments: EquippedAttachment[];
}