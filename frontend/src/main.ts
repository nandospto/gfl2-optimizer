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

type TabId = "characters" | "weapons" | "attachments" | "inventory";

const addBtn = document.getElementById("btn-add-character") as HTMLButtonElement;

const fullCharCache = new Map<number, FullChar>();

const statusEl = document.getElementById("status") as HTMLParagraphElement;
const listEl = document.getElementById("character-list") as HTMLUListElement;
const template = document.getElementById("character-item") as HTMLTemplateElement;

const detailEl = document.getElementById("detail") as HTMLElement;
const detailEmptyEl = document.getElementById("detail-empty") as HTMLParagraphElement;
const detailContentEl = document.getElementById("detail-content") as HTMLDivElement;

let characters: Character[] = [];
let allCharacters: Character[] = [];
let selectedCharacterId: number | null = null;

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

    button.disabled = !char.owned;
    levelEl.textContent = char.owned ? `Lv. ${char.level}` : "—";

    // Metadados para CSS e seleção
    button.dataset.id = String(char.id);
    button.dataset.element = char.element;
    button.dataset.rarity = String(char.rarity);
    if (char.id === selectedCharacterId && char.owned) {
      button.setAttribute("aria-current", "true");
    }

    // Atualiza o ícone SVG do elemento no card
    if (iconUse) {
      iconUse.setAttribute("href", `#icon-${char.element}`);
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

function showCharacterDetail(data: FullChar) {
  // Desestrutura o objeto FullChar corrigindo o acesso a character.element
  const { character, weapon, attachments = [], keys = [] } = data;
  selectedCharacterId = character.id;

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
      <div class="gfl-weapon-top">
        <strong class="gfl-weapon-name">${weapon.name}</strong>
        <span class="gfl-weapon-rank">R${weapon.rank}</span>
      </div>
      <div class="gfl-weapon-bottom">
        <span class="gfl-weapon-lv">Lv.${weapon.level}/60</span>
        <small>${weapon.type}</small>
      </div>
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
          ${att.is_calibrated ? '<span class="gfl-att-cal">Calibrado</span>' : ""}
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
          <li class="gfl-key-item ${k.unlocked ? "is-unlocked" : "is-locked"}" title="${k.type} (${k.cores_cost} cores)">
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
  if (!button || button.disabled) return;

  const id = Number(button.dataset.id);
  selectedCharacterId = id;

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
    if (id !== selectedCharacterId) return;
    showCharacterDetail(fullData);
  } catch (error) {
    console.error("Falha ao carregar detalhes:", error);
    if (id !== selectedCharacterId) return;
    detailContentEl.hidden = true;
    detailEmptyEl.hidden = false;
  }
});

// Inicialização com tratamento de erro caso a API esteja indisponível
async function init() {
  const detailStatsBarEl = document.getElementById("detail-stats-bar");
  if (detailStatsBarEl) {
    detailStatsBarEl.innerHTML = [
      ["atk", 0, "ATK"],
      ["hp", 0, "HP"],
      ["def", 0, "DEF"],
      ["critr", 0, "CRIT Rate"],
      ["atkb", 0, "ATK Boost"],
      ["hpb", 0, "HP Boost"],
      ["defb", 0, "DEF Boost"],
      ["critd", 0, "CRIT Damage"],
    ].map(([icon, val, label]) => `
    <div class="gfl-stat-cell">
    <svg><use href="#icon-${icon}"></use></svg>
    <strong>${val}</strong>
    <span>${label}</span>
    </div>
    `).join("");
  }

  try {
    characters = await fetchCharacters();
    allCharacters = characters;
    renderCharacters();
    (document.getElementById("btn-add-character") as HTMLButtonElement).disabled = false;

  } catch (error) {
    statusEl.hidden = false;
    statusEl.textContent = "Erro ao carregar personagens. Verifique se o servidor está rodando.";
    console.error(error);
  }
  setActiveTab("characters");
}

function toAssetFileName(name: string): string {
  return name
    .trim()
    .replace(/[:/\\?*"<>|\s]+/g, '_'); // "Nemesis: Gnosis" -> "Nemesis_Gnosis"
}


// 2. Modal de Adicionar / Editar
const modal = document.getElementById("character-modal") as HTMLDialogElement;
const form = document.getElementById("character-form") as HTMLFormElement;
const modalTitle = document.getElementById("character-modal-title")!;
const nameSelect = document.getElementById("char-name-select") as HTMLSelectElement;
const formError = document.getElementById("character-form-error")!;

let modalMode: "create" | "edit" = "create";
let editingCharId: number | null = null;
const weaponSelect = document.getElementById("char-weapon-select") as HTMLSelectElement;
const submitButton = document.getElementById("character-modal-submit") as HTMLButtonElement;

function openCreateModal(preselectName?: string) {
  modalMode = "create";
  editingCharId = null;
  modalTitle.textContent = "Adicionar Personagem";
  formError.hidden = true;
  form.reset();

  // Só lista personagens que ainda não estão na conta.
  const unowned = allCharacters.filter((c) => !c.owned);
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

function openEditModal(char: Character) {
  modalMode = "edit";
  editingCharId = char.id;
  modalTitle.textContent = `Editar ${char.name}`;
  formError.hidden = true;
  form.reset();

  nameSelect.innerHTML = `<option value="${char.name}">${char.name}</option>`;
  nameSelect.value = char.name;
  nameSelect.disabled = true; // no PUT não altera o catálogo
  weaponSelect.innerHTML = '<option value="">Nenhuma</option>';
  if (char.weapon_id !== null) {
    const currentWeapon = document.createElement("option");
    currentWeapon.value = String(char.weapon_id);
    currentWeapon.textContent = `Arma atual (#${char.weapon_id})`;
    weaponSelect.append(currentWeapon);
    weaponSelect.value = currentWeapon.value;
  }

  (form.elements.namedItem("level") as HTMLInputElement).value = String(char.level);
  (form.elements.namedItem("remold") as HTMLInputElement).value = String(char.remold);
  (form.elements.namedItem("vertebrae") as HTMLInputElement).value = String(char.vertebrae);
  (form.elements.namedItem("enhancement") as HTMLInputElement).value = String(char.enhancement);
  (form.elements.namedItem("max_keys") as HTMLInputElement).value = String(char.max_keys);
  submitButton.disabled = false;

  modal.showModal();
}

document.getElementById("btn-add-character")?.addEventListener("click", () => openCreateModal());
document.getElementById("btn-edit-character")?.addEventListener("click", () => {
  const character = allCharacters.find((char) => char.id === selectedCharacterId && char.owned);
  if (character) openEditModal(character);
});
document.getElementById("character-modal-close")?.addEventListener("click", () => modal.close());
document.getElementById("character-modal-cancel")?.addEventListener("click", () => modal.close());

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.hidden = true;

  const saveMode = modalMode;
  const saveId = editingCharId;
  const selectedName = nameSelect.value;
  const charMeta = allCharacters.find((c) => c.name === selectedName);
  const weaponRaw = (form.elements.namedItem("weapon_id") as HTMLSelectElement).value;
  const editedCharacter = modalMode === "edit"
    ? allCharacters.find((c) => c.id === editingCharId)
    : undefined;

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
    const url = saveMode === "create" ? "/api/characters" : `/api/characters/${saveId}`;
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

  try {
    characters = await fetchCharacters();
    allCharacters = characters;
    const savedCharacter = characters.find((char) =>
      saveMode === "edit"
        ? char.id === saveId
        : char.name === selectedName && Boolean(char.owned)
    );
    if (savedCharacter?.owned) {
      selectedCharacterId = savedCharacter.id;
      fullCharCache.delete(savedCharacter.id);
    }
    renderCharacters();

    if (savedCharacter?.owned) {
      try {
        const fullData = await fetchFullChar(savedCharacter.id);
        fullCharCache.set(savedCharacter.id, fullData);
        showCharacterDetail(fullData);
      } catch (error) {
        statusEl.hidden = false;
        statusEl.textContent = "Personagem salvo, mas não foi possível atualizar os detalhes.";
        console.error("Falha ao recarregar detalhes:", error);
      }
    }
  } catch (error) {
    statusEl.hidden = false;
    statusEl.textContent = "Personagem salvo, mas não foi possível atualizar a lista.";
    console.error("Falha ao atualizar personagens após salvar:", error);
  }
});

function syncAddButton(tab: TabId) {
  switch (tab) {
    case "characters":
      addBtn.hidden = false;
      addBtn.textContent = "+ Personagem";
      addBtn.disabled = allCharacters.length === 0;
      break;
    case "weapons":
      addBtn.hidden = false; // ou habilite quando criar o modal de arma
      addBtn.textContent = "+ Arma";
      addBtn.disabled = allCharacters.length === 0;
      break;
    case "attachments":
      addBtn.hidden = true; // ou habilite quando criar o modal de attachment
      break;
    case "inventory":
      addBtn.hidden = true; // rotas de inventário ainda comentadas no backend[cite: 7]
      break;
  }
}

export function setActiveTab(tab: TabId) {

  document.querySelectorAll<HTMLButtonElement>(".gfl-tab").forEach((el) => {
    el.setAttribute("aria-selected", String(el.dataset.tab === tab));
    el.addEventListener("click", () => setActiveTab(el.dataset.tab as TabId));
  });

  document.querySelectorAll<HTMLElement>("[data-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tab;
  });

  syncAddButton(tab);
}

document.querySelectorAll<HTMLButtonElement>(".gfl-tab").forEach((el) => {
  el.addEventListener("click", () => setActiveTab(el.dataset.tab as TabId));
});

init();