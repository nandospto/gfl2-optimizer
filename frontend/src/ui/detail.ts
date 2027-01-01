// Arquivo que lida com a renderização dos detalhes do personagem selecionado no roster

import type { Character, FullChar } from "../types/character.ts";
import { getElementIconSrc, getWholeSrc } from "../assets.ts";
import { state } from "../state.ts";


// Carregamento dos elementos do DOM para manipulação
// Section de detalhes do personagem
export const detailEl = document.getElementById("detail") as HTMLElement;
// Container do conteúdo de detalhes do personagem vazio (quando nenhum personagem é selecionado)
export const detailEmptyEl = document.getElementById("detail-empty") as HTMLParagraphElement;
// Container do conteúdo de detalhes do personagem preenchido
export const detailContentEl = document.getElementById("detail-content") as HTMLDivElement;

export function renderStats() {
  const detailStatsBarEl = document.getElementById("detail-stats-bar");
  if (!detailStatsBarEl) return;

  const groups = [
    { icon: "atk", label: "ATK", val: 0, subType: "boost", subLabel: "Boost", subVal: "0%" },
    { icon: "hp", label: "HP", val: 0, subType: "boost", subLabel: "Boost", subVal: "0%" },
    { icon: "def", label: "DEF", val: 0, subType: "boost", subLabel: "Boost", subVal: "0%" },
    {
      icon: "critr",
      label: "CRIT Rate",
      val: "0%",
      subType: "stat",
      subIcon: "critd",
      subLabel: "CRIT DMG",
      subVal: "0%",
    },
  ] as const;

  detailStatsBarEl.innerHTML = groups
    .map(
      (g) => `
      <div class="gfl-stat-col">
        <div class="gfl-stat-main">
          <svg class="gfl-stat-icon" aria-hidden="true">
            <use href="#icon-${g.icon}"></use>
          </svg>
          <div class="gfl-stat-info">
            <span class="gfl-stat-name">${g.label}</span>
            <strong class="gfl-stat-val">${g.val}</strong>
          </div>
        </div>

        <div class="gfl-stat-sub ${g.subType === "boost" ? "is-boost" : ""}">
          ${
            g.subType === "stat"
              ? `<svg class="gfl-stat-sub-icon" aria-hidden="true"><use href="#icon-${g.subIcon}"></use></svg>`
              : ""
          }
          <span class="gfl-stat-sub-name">${g.subLabel}</span>
          <strong class="gfl-stat-sub-val">${g.subVal}</strong>
        </div>
      </div>
    `
    )
    .join("");
}

// Função chamada no init do main.ts
// para renderizar os detalhes do personagem selecionado no roster
export function showCharacterDetail(data: FullChar) {
  // Separa o FullChar em suas partes
  const { character, weapon, attachments = [], keys = [] } = data;
  // Salva o personagem selecionado no state para referência futura
  state.selectedCharacterId = character.id;
  // Atualiza o dataset do elemento de detalhes com o elemento do personagem
  detailEl.dataset.element = character.element;
  // BG do personagem 'whole' (imagem de fundo do personagem)
  const detailBgEl = document.getElementById("detail-bg-whole") as HTMLImageElement | null;
  // Se o elemento no html existe, atualiza o src da imagem de fundo com a imagem do personagem
  if (detailBgEl) {
    detailBgEl.src = getWholeSrc(character.name);
  }

  // O container de detalhes do personagem vazio é escondido
  // e o container de detalhes preenchido é mostrado
  detailEmptyEl.hidden = true;
  detailContentEl.hidden = false;

  // Atualiza o ícone do elemento do personagem no container de detalhes
  const detailIconUse = detailContentEl.querySelector<HTMLImageElement>("#detail-element-icon");
  if (detailIconUse) {
    detailIconUse.setAttribute("src", getElementIconSrc(character.element));
  }

  // Mapeia os campos do personagem para os elementos do DOM correspondentes
  const fields = detailContentEl.querySelectorAll<HTMLElement>("[data-field]");
  fields.forEach((el) => {
    const key = el.dataset.field as keyof Character;
    const value = character[key];
    // Se o valor do campo for nulo ou indefinido, mostra um traço "—" no lugar do valor
    el.textContent = value !== null && value !== undefined ? String(value) : "—";
  });

  // Carrega o elemento no html que mostra os detalhes da arma equipada do personagem
  // Se existe uma arma equipada, mostra os detalhes da arma,
  // caso contrário, mostra uma mensagem de que não há arma equipada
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

  // Carrega o elemento no html que mostra os anexos do personagem
  const attachmentsEl = document.getElementById("detail-attachments")!;
  const slots = [1, 2, 3, 4] as const;

  // Mapeamento e carregamento dos attachments do personagem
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

  // Carrega o elemento no html que mostra as keys do personagem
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

// Função que limpa os detalhes do personagem selecionado no roster
export function clearDetail() {
  detailContentEl.hidden = true;
  detailEmptyEl.hidden = false;
}