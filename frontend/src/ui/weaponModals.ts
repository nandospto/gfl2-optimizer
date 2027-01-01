import type { Weapon } from "../types/character.ts";
import { state } from "../state.ts";

export type SavedInfo2 = { mode: "create" | "edit"; id: number | null; name: string; };
let onSaved: (info: SavedInfo2) => void;

const modal = document.getElementById("weapons-modal") as HTMLDialogElement;
const form = document.getElementById("weapons-form") as HTMLFormElement; // false
const modalTitle = document.getElementById("weapons-modal-title")!;
const nameSelect = document.getElementById("weapons-name-select") as HTMLSelectElement; // false
const formError = document.getElementById("weapons-form-error")!; // false
const submitButton = document.getElementById("weapons-modal-submit") as HTMLButtonElement; // false

document.getElementById("weapons-modal-close")?.addEventListener("click", () => modal.close());
document.getElementById("weapons-modal-cancel")?.addEventListener("click", () => modal.close());

let modalMode: "create" | "edit" = "create";
let editingCharId: number | null = null;
const weaponSelect = document.getElementById("weapons-weapon-select") as HTMLSelectElement;

// console.log(document.getElementById("tab-weapons")?.hidden);

export function initModal(callback: (info: SavedInfo2) => void) {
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

        try {
            const url = saveMode === "create" ? "/api/weapons" : `/api/weapons/${saveId}`;
            const method = saveMode === "create" ? "POST" : "PUT";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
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

        onSaved({ mode: saveMode, id: saveId, name: selectedName });
    });
}

export function openCreateWeaponModal(preselectName?: string) {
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

export function openEditWeaponModal(weap: Weapon) {
    // modalMode = "edit";
    // editingCharId = weap.id;
    // modalTitle.textContent = `Editar ${weap.name}`;
    // formError.hidden = true;
    // form.reset();

    // nameSelect.innerHTML = `<option value="${weap.name}">${weap.name}</option>`;
    // nameSelect.value = weap.name;
    // nameSelect.disabled = true; // no PUT não altera o catálogo
    // weaponSelect.innerHTML = '<option value="">Nenhuma</option>';

    // (form.elements.namedItem("level") as HTMLInputElement).value = String(weap.level);
    // (form.elements.namedItem("remold") as HTMLInputElement).value = String(weap.rarity);
    // (form.elements.namedItem("vertebrae") as HTMLInputElement).value = String(weap.type);
    // (form.elements.namedItem("enhancement") as HTMLInputElement).value = String(weap.rank);
    // submitButton.disabled = false;

    // modal.showModal();
}
