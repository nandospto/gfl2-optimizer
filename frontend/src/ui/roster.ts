import { state } from "../state.ts";
import { getElementIconSrc, getPortraitSrc, getWepImgSrc } from "../assets.ts";
import { openEditWeaponModal } from "./weaponModals.ts";
import { fetchFullWeapon } from "../services/api.ts";

// Barra de status
export const statusEl = document.getElementById("status") as HTMLParagraphElement;
// Grid da tabela da lista
export const listEl = document.getElementById("character-list") as HTMLUListElement;
// Template dos cards de personagens que vão na lista
export const template = document.getElementById("character-item") as HTMLTemplateElement;

export const listEl2 = document.getElementById("weapons-list") as HTMLUListElement;
export const template2 = document.getElementById("weapon-item") as HTMLTemplateElement;

// Função de inicialização do rooster dos personagens
export function initRoster(onSelect: (id: number) => void) {
  listEl.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement).closest("button");
    if (!button || button.disabled) return;

    listEl.querySelectorAll("button[aria-current]").forEach((btn) =>
      btn.removeAttribute("aria-current"));
    button.setAttribute("aria-current", "true");
    onSelect(Number(button.dataset.id));
  });
}

// Funções de apoio
export function renderCharacters() {
  if (state.characters.length === 0) {
    statusEl.hidden = false;
    statusEl.textContent = "Nenhuma personagem encontrada.";
    listEl.replaceChildren();
    return;
  }

  statusEl.hidden = true;

  const nodes = state.characters.map((char) => {
    const clone = template.content.cloneNode(true) as DocumentFragment;
    const button = clone.querySelector("button")!;
    const nameEl = clone.querySelector<HTMLSpanElement>('[data-field="name"]')!;
    const levelEl = clone.querySelector<HTMLElement>('[data-field="level"]')!;
    const iconUse = clone.querySelector<HTMLImageElement>("img");

    button.disabled = !char.owned;
    levelEl.textContent = char.owned ? `Lv. ${char.level}` : "—";

    // Metadados para CSS e seleção
    button.dataset.id = String(char.id);
    button.dataset.element = char.element;
    button.dataset.rarity = String(char.rarity);
    if (char.id === state.selectedCharacterId && char.owned) {
      button.setAttribute("aria-current", "true");
    }

    // Atualiza o ícone SVG do elemento no card
    if (iconUse) {
      iconUse.setAttribute("src", getElementIconSrc(char.element));
    }

    const portraitEl = clone.querySelector<HTMLImageElement>('[data-field="portrait"]');
    if (portraitEl) {
      portraitEl.src = getPortraitSrc(char.name);
    }

    nameEl.textContent = char.name;

    return clone;
  });

  listEl.replaceChildren(...nodes);
}

export function showStatus(text: string) {
  statusEl.textContent = text;
  statusEl.hidden = false;
}

// For weapons

export async function renderWeapons() {
  const nodes = state.weapons.map(async (weapon) => {
    const clone = template2.content.cloneNode(true) as DocumentFragment;
    const button = clone.querySelector("button")!;

    let fwep = await fetchFullWeapon(weapon.id);

    button.dataset.id = String(weapon.id);
    button.dataset.rarity = weapon.rarity;
    button.classList.add("gfl-slot-weapon");

    clone.querySelector(".gfl-slot-element-weapon")!.remove();
    clone.querySelector('[data-field="name"]')!.textContent = weapon.name;
    clone.querySelector('[data-field="level"]')!.textContent = `Lv. ${weapon.level}`;
    const imgEl = clone.querySelector<HTMLImageElement>('[data-field="weapon-img"]');
    if (imgEl) {
      const weaponSrc = getWepImgSrc(weapon.name);
      if (weaponSrc) imgEl.src = weaponSrc;
    }

    // Listener para o botão de editar arma, que abre o modal de edição
    button.addEventListener("click", () => {
      // console.log("selected weapon id", fwep);
      if (fwep) openEditWeaponModal(fwep);
    });

    return clone;
  });
  listEl2.replaceChildren(...(await Promise.all(nodes)));
  document.getElementById("weapons-status")!.textContent =
    nodes.length ? "" : "Nenhuma arma encontrada.";
}