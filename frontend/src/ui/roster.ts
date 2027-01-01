import { state } from "../state.ts";
import { getPortraitSrc } from "../assets.ts";

// Barra de status
export const statusEl = document.getElementById("status") as HTMLParagraphElement;
// Grid da tabela da lista
export const listEl = document.getElementById("character-list") as HTMLUListElement;
export const listEl2 = document.getElementById("weapons-list") as HTMLUListElement;
// Template dos cards de personagens que vão na lista
export const template = document.getElementById("character-item") as HTMLTemplateElement;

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
            iconUse.setAttribute("src", `src/assets/icons/${char.element}.png`);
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

export function renderWeapons() {
    if (state.weapons.length === 0) {
        statusEl.hidden = false;
        statusEl.textContent = "Nenhuma arma encontrada.";
        listEl2.replaceChildren();
        return;
    }

    statusEl.hidden = true;

    const nodes = state.weapons.map((weapon) => {
        const clone = template.content.cloneNode(true) as DocumentFragment;
        const button = clone.querySelector("button")!;
        const nameEl = clone.querySelector<HTMLSpanElement>('[data-field="name"]')!;
        const levelEl = clone.querySelector<HTMLElement>('[data-field="level"]')!;
        const iconUse = clone.querySelector<HTMLImageElement>("img");

        button.disabled = !weapon;
        levelEl.textContent = weapon ? `Lv. ${weapon.level}` : "—";

        // Metadados para CSS e seleção
        button.dataset.id = String(weapon.id);
        // button.dataset.type = weapon;
        button.dataset.rarity = String(weapon.rarity);
        if (weapon.id === state.selectedCharacterId && weapon) {
            button.setAttribute("aria-current", "true");
        }

        // Atualiza o ícone SVG do elemento no card
        if (iconUse) {
            iconUse.setAttribute("src", `src/assets/icons/${weapon}.png`);
        }

        const portraitEl = clone.querySelector<HTMLImageElement>('[data-field="portrait"]');
        if (portraitEl) {
            portraitEl.src = getPortraitSrc(weapon.name);
        }

        nameEl.textContent = weapon.name;

        return clone;
    });

    listEl.replaceChildren(...nodes);
}