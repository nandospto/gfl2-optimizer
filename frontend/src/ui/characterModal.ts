import type { Character } from "../types/character.ts";
import { state } from "../state.ts";

export type SavedInfo = {
    mode: "create" | "edit";
    id: number | null;
    name: string;
    transferredFromId?: number;
};
let onSaved: (info: SavedInfo) => void;

const modal = document.getElementById("character-modal") as HTMLDialogElement;
const form = document.getElementById("character-form") as HTMLFormElement;
const modalTitle = document.getElementById("character-modal-title")!;
const nameSelect = document.getElementById("char-name-select") as HTMLSelectElement;
const formError = document.getElementById("character-form-error")!;
const submitButton = document.getElementById("character-modal-submit") as HTMLButtonElement;

document.getElementById("character-modal-close")?.addEventListener("click", () => modal.close());
document.getElementById("character-modal-cancel")?.addEventListener("click", () => modal.close());

let modalMode: "create" | "edit" = "create";
let editingCharId: number | null = null;
const weaponSelect = document.getElementById("char-weapon-select") as HTMLSelectElement;

export function initModal(callback: (info: SavedInfo) => void) {
    onSaved = callback;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        formError.hidden = true;

        const saveMode = modalMode;
        const saveId = editingCharId;
        const selectedName = nameSelect.value;
        const charMeta = state.characters.find((c) => c.name === selectedName);
        const weaponRaw = (form.elements.namedItem("weapon_id") as HTMLSelectElement).value;
        // const editedCharacter = modalMode === "edit"
        //   ? allCharacters.find((c) => c.id === editingCharId)
        //   : undefined;

        const payload = {
            name: selectedName,
            weapon_type: charMeta?.weapon_type ?? "",
            level: Number((form.elements.namedItem("level") as HTMLInputElement).value),
            remold: Number((form.elements.namedItem("remold") as HTMLInputElement).value),
            vertebrae: Number((form.elements.namedItem("vertebrae") as HTMLInputElement).value),
            enhancement: Number((form.elements.namedItem("enhancement") as HTMLInputElement).value),
            max_keys: Number((form.elements.namedItem("max_keys") as HTMLInputElement).value),
            weapon_id: weaponRaw ? Number(weaponRaw) : null,
        };

        let transferredFromId: number | undefined;
        if (saveMode === "edit" && payload.weapon_id !== null) {
            const selectedWeapon = state.fullWeaponCache.get(payload.weapon_id);
            if (selectedWeapon?.equipped_by_id != null && selectedWeapon.equipped_by_id !== saveId) {
                const ownerName = selectedWeapon.equipped_by_name ?? "outro personagem";
                if (!window.confirm(`Deseja desequipar de ${ownerName} e equipar em ${selectedName}?`)) {
                    return;
                }
                transferredFromId = selectedWeapon.equipped_by_id;
            }
        }

        try {
            const url = saveMode === "create" ? "/api/characters" : `/api/characters/${saveId}`;
            const method = saveMode === "create" ? "POST" : "PUT";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...payload,
                    ...(transferredFromId === undefined ? {} : { transfer_from_id: transferredFromId }),
                }),
            });

            if (!res.ok) {
                throw new Error(`Erro HTTP ${res.status}`);
            }

            modal.close();
        } catch (err) {
            formError.textContent = err instanceof Error ? err.message : "Erro ao salvar personagem.";
            formError.hidden = false;
            return;
        }

        onSaved({
            mode: saveMode,
            id: saveId,
            name: selectedName,
            ...(transferredFromId === undefined ? {} : { transferredFromId }),
        });
    });
}

export function openCreateModal(preselectName?: string) {
    modalMode = "create";
    editingCharId = null;
    modalTitle.textContent = "Adicionar Personagem";
    formError.hidden = true;
    form.reset();

    // Só lista personagens que ainda não estão na conta.
    const unowned = state.characters.filter((c) => !c.owned);
    nameSelect.innerHTML = "";
    nameSelect.disabled = false;
    weaponSelect.innerHTML = '<option value="">Nenhuma</option>';
    weaponSelect.value = "";
    weaponSelect.disabled = false;

    for (const c of unowned) {
        const opt = document.createElement("option");
        opt.value = c.name;
        opt.textContent = `${c.name} (${c.rarity}★ · ${c.element})`;
        nameSelect.append(opt);
    }

    if (preselectName) nameSelect.value = preselectName;
    submitButton.disabled = unowned.length === 0;
    if (unowned.length === 0) {
        formError.textContent = "Todas as personagens do catálogo já foram adicionadas.";
        formError.hidden = false;
    }
    modal.showModal(); // bloqueia cliques no fundo
}

export function openEditModal(char: Character) {
    modalMode = "edit";
    editingCharId = char.id;
    modalTitle.textContent = `Editar ${char.name}`;
    formError.hidden = true;
    form.reset();

    nameSelect.innerHTML = `<option value="${char.name}">${char.name}</option>`;
    nameSelect.value = char.name;
    nameSelect.disabled = true; // no PUT não altera o catálogo
    weaponSelect.innerHTML = '<option value="">Nenhuma</option>';

    if (state.fullWeaponCache !== null) {
        if (char.weapon_id !== null) {
            const currentWeaponData = state.fullWeaponCache.get(char.weapon_id)
                ?? state.weapons.find((weapon) => weapon.id === char.weapon_id);
            const currentWeapon = document.createElement("option");
            currentWeapon.value = String(char.weapon_id);
            currentWeapon.textContent = currentWeaponData?.name ?? `Arma #${char.weapon_id}`;
            weaponSelect.append(currentWeapon);
            weaponSelect.value = String(char.weapon_id);
        }
        for (const w of state.weapons) {
            const fwep = state.fullWeaponCache.get(w.id);
            if (fwep && fwep.equipped_by_id !== char.id && char.weapon_type === w.type) {
                const opt = document.createElement("option");
                opt.value = String(w.id);
                if (fwep.equipped_by_name !== null && fwep.equipped_by_name !== char.name) {
                    opt.textContent = `${w.name} (${fwep.equipped_by_name})`;
                } else {
                    opt.textContent = w.name;
                }
                weaponSelect.append(opt);
            }
        }
    }

    (form.elements.namedItem("level") as HTMLInputElement).value = String(char.level);
    (form.elements.namedItem("remold") as HTMLInputElement).value = String(char.remold);
    (form.elements.namedItem("vertebrae") as HTMLInputElement).value = String(char.vertebrae);
    (form.elements.namedItem("enhancement") as HTMLInputElement).value = String(char.enhancement);
    (form.elements.namedItem("max_keys") as HTMLInputElement).value = String(char.max_keys);
    submitButton.disabled = false;

    modal.showModal();
}