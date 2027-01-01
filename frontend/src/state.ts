import type { Character, FullChar, Weapon } from "./types/character";
import type { TabId } from "./ui/tabs.ts";

export const state = {
    characters: [] as Character[],
    weapons: [] as Weapon[],
    selectedCharacterId: null as number | null,
    fullCharCache: new Map<number, FullChar>(),
    activeTab: "Character" as TabId | null,
}