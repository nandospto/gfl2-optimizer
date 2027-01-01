import type { Weapon, FullWeapon, WeaponCatalogue } from "../types/character.ts";
import { state } from "../state.ts";

export type SavedInfo2 = { mode: "create" | "edit"; id: number | null; name: string };
let onSaved: (info: SavedInfo2) => void;

const modal = document.getElementById("weapon-modal") as HTMLDialogElement;
const form = document.getElementById("weapon-form") as HTMLFormElement;
const modalTitle = document.getElementById("weapon-modal-title")!;
const nameSelect = document.getElementById("weapon-name-select") as HTMLSelectElement;
const formError = document.getElementById("weapon-form-error")!;
const submitButton = document.getElementById("weapon-modal-submit") as HTMLButtonElement;

const levelInput = form.elements.namedItem("level") as HTMLInputElement;
const rankInput = form.elements.namedItem("rank") as HTMLInputElement;
const rarityInput = form.elements.namedItem("rarity") as HTMLInputElement;
const typeInput = form.elements.namedItem("type") as HTMLInputElement;

document.getElementById("weapon-modal-close")?.addEventListener("click", () => modal.close());
document.getElementById("weapon-modal-cancel")?.addEventListener("click", () => modal.close());

let modalMode: "create" | "edit" = "create";
let editingWeaponId: number | null = null;
let editingWeapon: Weapon | null = null;

function getCatalogEntries(): Array<WeaponCatalogue & { type?: string }> {
    state.weaponCatalog = state.weaponCatalog ?? new Map();
    return Array.from(state.weaponCatalog.values());
}

function syncCatalogMetaFields(name: string) {
    const catalogItem = getCatalogEntries().find((item) => item.name === name);
    //   console.log('change')

    if (!catalogItem) {
        rarityInput.value = "";
        typeInput.value = "";
        return;
    }

    rarityInput.value = `${catalogItem.rarity}★`;
    typeInput.value = catalogItem.type;
}


export function initModal2(callback: (info: SavedInfo2) => void) {
    onSaved = callback;

    nameSelect.addEventListener("change", () => {
        syncCatalogMetaFields(nameSelect.value);
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        formError.hidden = true;

        const saveMode = modalMode;
        const saveId = editingWeaponId;
        const selectedName = nameSelect.value;

        const level = Number(levelInput.value);
        const rank = Number(rankInput.value);

        if (!selectedName || Number.isNaN(level) || Number.isNaN(rank)) {
            formError.textContent = "Preencha arma, level e rank.";
            formError.hidden = false;
            return;
        }

        const isCreate = saveMode === "create";
        const url = isCreate ? "/api/weapons" : `/api/weapons/${saveId}`;
        const method = isCreate ? "POST" : "PUT";

        // No POST enviamos apenas name/level/rank (backend resolve catalog_id e weapon_type).
        // No PUT enviamos WeaponUpsertInput compatível com o handler Go atual.
        const payload = isCreate
            ? { name: selectedName, level, rank }
            : {
                id: saveId,
                name: editingWeapon?.name ?? selectedName,
                rarity: editingWeapon?.rarity ?? "4",
                type: editingWeapon?.type ?? typeInput.value,
                level,
                rank,
                attachments: [],
            };

        submitButton.disabled = true;

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const msg = await res.text();
                throw new Error(msg || `Erro HTTP ${res.status}`);
            }

            modal.close();
        } catch (err) {
            formError.textContent = err instanceof Error ? err.message : "Erro ao salvar arma.";
            formError.hidden = false;
            return;
        } finally {
            submitButton.disabled = false;
        }

        onSaved?.({ mode: saveMode, id: saveId, name: selectedName });
        // console.log('submit');
    });
}

export function openCreateWeaponModal(preselectName?: string) {
    modalMode = "create";
    editingWeaponId = null;
    editingWeapon = null;
    modalTitle.textContent = "Adicionar Arma";
    formError.hidden = true;
    form.reset();

    const catalog = getCatalogEntries();
    nameSelect.innerHTML = "";
    nameSelect.disabled = false;

    for (const item of catalog) {
        const opt = document.createElement("option");
        opt.value = item.name;
        opt.textContent = `${item.name}`;
        nameSelect.append(opt);
    }

    if (preselectName && catalog.some((c) => c.name === preselectName)) {
        nameSelect.value = preselectName;
    }

    syncCatalogMetaFields(nameSelect.value);
    submitButton.disabled = catalog.length === 0;

    if (catalog.length === 0) {
        formError.textContent = "Nenhuma arma encontrada no catálogo.";
        formError.hidden = false;
    }

    modal.showModal();
}


export function openEditWeaponModal(fwep: FullWeapon) {
    try {
        const attachments = fwep.attachments ?? [];

        if (!fwep?.id) {
            throw new Error("Arma não encontrada.");
        }

        modalMode = "edit";
        editingWeaponId = fwep.id;
        editingWeapon = fwep;
        modalTitle.textContent = `Editar ${fwep.name}`;
        formError.hidden = true;
        form.reset();
        
        nameSelect.innerHTML = "";
        const opt = document.createElement("option");
        opt.value = fwep.name;
        opt.textContent = `${fwep.name}`;
        nameSelect.append(opt);
        nameSelect.value = fwep.name;
        nameSelect.disabled = true;

        levelInput.value = String(fwep.level);
        rankInput.value = String(fwep.rank);
        rarityInput.value = `${fwep.rarity}★`;
        typeInput.value = fwep.type;

        submitButton.disabled = false;
        modal.showModal();
    }
    catch (error) { }
}