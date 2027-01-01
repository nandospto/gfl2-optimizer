import type { Character, FullChar, FullWeapon, Weapon, WeaponCatalogue } from "./types/character";
import type { TabId } from "./ui/tabs.ts";

export const state = {
    characters: [] as Character[],                       // Personagens da conta
    fullCharCache: new Map<number, FullChar>(),          // Chave: character.id (number)

    weaponCatalog: new Map<string, WeaponCatalogue>(),   // Molde único por nome: "Planeta" -> dados base
    weapons: [] as Weapon[],                             // Instâncias da conta (permite 2+ "Planeta" com IDs diferentes)
    fullWeaponCache: new Map<number, FullWeapon>(),      // Chave: weapon.id (number) -> cada cópia tem seu próprio ID

    selectedCharacterId: null as number | null,
    selectedWeaponId: null as number | null,

    activeTab: "Characters" as TabId | null,
};