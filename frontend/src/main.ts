import { fetchCharacters, fetchFullChar } from "./services/api";
import type { Character, FullChar } from "./types/character";

// Carregamento dinâmico do vite para o servidor de assets (portraits e whole)
const portraitModules = import.meta.glob<{ default: string }>(
  "./assets/portraits/*.png",
  { eager: true }
);

const wholeModules = import.meta.glob<{ default: string }>(
  "./assets/whole/*.png",
  { eager: true }
);

function getPortraitSrc(name: string): string {
  const file = toAssetFileName(name);
  return portraitModules[`./assets/portraits/${file}.png`]?.default ?? "";
}

function getWholeSrc(name: string): string {
  const file = toAssetFileName(name);
  return wholeModules[`./assets/whole/${file}.png`]?.default ?? "";
}
// Fim do Carregamento dinâmico do vite para o servidor de assets (portraits e whole)

const fullCharCache = new Map<number, FullChar>();

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const listEl = document.getElementById("character-list") as HTMLUListElement;
const template = document.getElementById("character-item") as HTMLTemplateElement;

const detailEl = document.getElementById("detail") as HTMLElement;
const detailEmptyEl = document.getElementById("detail-empty") as HTMLParagraphElement;
const detailContentEl = document.getElementById("detail-content") as HTMLDivElement;

let characters: Character[] = [];

function renderCharacters() {
  if (characters.length === 0) {
    statusEl.hidden = false;
    statusEl.textContent = "Nenhuma personagem encontrada.";
    listEl.replaceChildren();
    return;
  }

  statusEl.hidden = true;

  const nodes = characters.map((char) => {
    const clone = template.content.cloneNode(true) as DocumentFragment;
    const button = clone.querySelector("button")!;
    const nameEl = clone.querySelector<HTMLSpanElement>('[data-field="name"]')!;
    const levelEl = clone.querySelector<HTMLElement>('[data-field="level"]')!;
    const iconUse = clone.querySelector<SVGUseElement>("use");

    // Metadados para CSS e seleção
    button.dataset.id = String(char.id);
    button.dataset.element = char.element;
    button.dataset.rarity = String(char.rarity);

    // Atualiza o ícone SVG do elemento no card
    if (iconUse) {
      iconUse.setAttribute("href", `#icon-${char.element}`);
    }

    const portraitEl = clone.querySelector<HTMLImageElement>('[data-field="portrait"]');
    if (portraitEl) {
      portraitEl.src = getPortraitSrc(char.name);
    }

    nameEl.textContent = char.name;
    levelEl.textContent = `Lv. ${char.level}`;

    return clone;
  });

  listEl.replaceChildren(...nodes);
}

function showCharacterDetail(data: FullChar) {
  // Desestrutura o objeto FullChar corrigindo o acesso a character.element
  const { character, weapon, attachments = [], keys = [] } = data;

  // 1. Aplica o data-element no #detail (ativa o --accent do CSS)
  detailEl.dataset.element = character.element;

  const detailBgEl = document.getElementById("detail-bg-whole") as HTMLImageElement | null;
  if (detailBgEl) {
    detailBgEl.src = getWholeSrc(character.name);
  }


  detailEmptyEl.hidden = true;
  detailContentEl.hidden = false;

  // 2. Atualiza o ícone SVG do elemento
  const detailIconUse = detailContentEl.querySelector<SVGUseElement>("#detail-element-icon use");
  if (detailIconUse) {
    detailIconUse.setAttribute("href", `#icon-${character.element}`);
  }

  // 3. Preenche os campos simples da tabela `character`
  const fields = detailContentEl.querySelectorAll<HTMLElement>("[data-field]");
  fields.forEach((el) => {
    const key = el.dataset.field as keyof Character;
    const value = character[key];
    el.textContent = value !== null && value !== undefined ? String(value) : "—";
  });

  // 4. Renderiza a Arma Equipada
  const weaponEl = document.getElementById("detail-weapon")!;
  if (weapon) {
    weaponEl.dataset.rarity = weapon.rarity;
    weaponEl.innerHTML = `
      <div class="gfl-weapon-main">
        <strong>${weapon.name}</strong>
        <span class="gfl-weapon-rank">R${weapon.rank}</span>
      </div>
      <small>Lv.${weapon.level}/60 • ${weapon.type}</small>
    `;
  } else {
    delete weaponEl.dataset.rarity;
    weaponEl.innerHTML = `<span class="gfl-muted">Nenhuma arma equipada</span>`;
  }

  // 5. Renderiza os 4 Slots de Attachments
  const attachmentsEl = document.getElementById("detail-attachments")!;
  const slots = [1, 2, 3, 4] as const;

  attachmentsEl.innerHTML = slots
    .map((slotNum) => {
      const att = attachments.find((a) => a.slot === slotNum);
      if (!att) {
        return `<li class="gfl-att-slot is-empty"><span>Slot ${slotNum}</span><small>Vazio</small></li>`;
      }
      return `
        <li class="gfl-att-slot ${att.is_calibrated ? "is-calibrated" : ""}">
          <span class="gfl-att-type">${att.type}</span>
          <small class="gfl-att-set">${att.set_name}</small>
        </li>
      `;
    })
    .join("");

  // 6. Renderiza as Keys (Neural Helix)
  const keysEl = document.getElementById("detail-keys")!;
  const keysActiveEl = document.getElementById("detail-keys-active")!;
  const unlockedCount = keys.filter((k) => k.unlocked).length;

  keysActiveEl.textContent = String(unlockedCount);

  if (keys.length > 0) {
    keysEl.innerHTML = keys
      .map(
        (k) => `
        <li class="gfl-key-item ${k.unlocked ? "is-unlocked" : ""}" title="${k.type} (${k.cores_cost} cores)">
          <span class="gfl-key-dot"></span>
          <span class="gfl-key-name">${k.name}</span>
        </li>
      `
      )
      .join("");
  } else {
    keysEl.innerHTML = `<li class="gfl-muted">Nenhuma key cadastrada</li>`;
  }
}

// Delegação de clique na lista + indicação visual de item ativo (aria-current)
listEl.addEventListener("click", async (event) => {
  const button = (event.target as HTMLElement).closest("button");
  if (!button) return;

  const id = Number(button.dataset.id);

  // Marca o botão ativo imediatamente
  listEl.querySelectorAll("button[aria-current]").forEach((btn) => {
    btn.removeAttribute("aria-current");
  });
  button.setAttribute("aria-current", "true");

  try {
    let fullData = fullCharCache.get(id);

    if (!fullData) {
      fullData = await fetchFullChar(id);
      fullCharCache.set(id, fullData);
    }

    showCharacterDetail(fullData);
  } catch (error) {
    console.error("Falha ao carregar detalhes:", error);
  }
});

// Inicialização com tratamento de erro caso a API esteja indisponível
async function init() {
  try {
    characters = await fetchCharacters();
    renderCharacters();
  } catch (error) {
    statusEl.hidden = false;
    statusEl.textContent = "Erro ao carregar personagens. Verifique se o servidor está rodando.";
    console.error(error);
  }
}

function toAssetFileName(name: string): string {
  return name
    .trim()
    .replace(/[:/\\?*"<>|\s]+/g, '_'); // "Nemesis: Gnosis" -> "Nemesis_Gnosis"
}

init();
