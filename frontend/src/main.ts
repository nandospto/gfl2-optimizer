import { fetchCharacters } from './services/api';

type Character = Awaited<ReturnType<typeof fetchCharacters>>[number];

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

    nameEl.textContent = char.name;
    levelEl.textContent = `Lv. ${char.level}`;

    return clone;
  });

  listEl.replaceChildren(...nodes);
}

function showCharacterDetail(char: Character) {
  // Aplica o data-element no #detail (ativa o --accent do CSS)
  detailEl.dataset.element = char.element;

  // Alterna visibilidade entre estado vazio e conteúdo
  detailEmptyEl.hidden = true;
  detailContentEl.hidden = false;

  // Atualiza o ícone SVG do elemento dentro do #detail
  const detailIconUse = detailContentEl.querySelector<SVGUseElement>("#detail-element-icon use");
  if (detailIconUse) {
    detailIconUse.setAttribute("href", `#icon-${char.element}`);
  }

  // Preenche automaticamente todos os elementos [data-field] do #detail-content
  const fields = detailContentEl.querySelectorAll<HTMLElement>("[data-field]");

  fields.forEach((el) => {
    const key = el.dataset.field as keyof Character;
    const value = char[key];
    el.textContent = value !== null && value !== undefined ? String(value) : "—";
  });
}

// Delegação de clique na lista + indicação visual de item ativo (aria-current)
listEl.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest("button");
  if (!button) return;

  const id = Number(button.dataset.id);
  const selected = characters.find((c) => c.id === id);
  if (!selected) return;

  listEl.querySelectorAll("button[aria-current]").forEach((btn) => {
    btn.removeAttribute("aria-current");
  });
  button.setAttribute("aria-current", "true");

  showCharacterDetail(selected);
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

init();
