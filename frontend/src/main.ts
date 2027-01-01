const VERSION = "0.1.2";
// Import para os tipos de dados do personagem
import type { SavedInfo } from "./ui/characterModal.ts";
import type { SavedInfo2 } from "./ui/weaponModals.ts";

// Import para as variáveis de estado e funções auxiliares
import { state } from "./state.ts";
import { fetchCharacters, fetchFullChar, fetchWeapons, fetchFullWeapon, fetchWeaponsCatalog } from "./services/api";
import { clearDetail, renderStats, showCharacterDetail, } from "./ui/detail.ts";
import { initRoster, renderCharacters, renderWeapons, showStatus } from "./ui/roster.ts";
import { initModal, openCreateModal, openEditModal } from "./ui/characterModal.ts";
import { openCreateAttachmentModal } from "./ui/attachmentsModals.ts";
import { openCreateWeaponModal, initModal2, openEditWeaponModal } from "./ui/weaponModals.ts";
import { initTabs, setActiveTab } from "./ui/tabs.ts";

// Função que seleciona um personagem pelo ID
async function selectCharacter(id: number) {
  // Seta o Id na variável do arquivo state.ts
  // para guardar quem está selecionado
  state.selectedCharacterId = id;

  // Try-Catch: Usa um fetch na API para pegar informações detalhadas do personagem. FullChar
  try {
    // Cria a variável data e tenta pegar o
    // personagem do cache pelo ID no state.fullCharCache
    // state.fullCharCache é um Map<number,
    // FullChar> que guarda os personagens detalhados já carregados para evitar fetchs desnecessários
    let data = state.fullCharCache.get(id);

    // Caso não exista data, faz o fetch na API para o cache do state.fullCharCache
    if (!data) {
      data = await fetchFullChar(id);
      state.fullCharCache.set(id, data);
    }
    // Se o Id dado para a função for o mesmo do ultimo personagem clicado, então mostra os detalhes do personagem
    if (id === state.selectedCharacterId) showCharacterDetail(data);
  } catch (error) {
    // Catch trata do erro.
    // Mostra a mensagem de erro
    console.error("Falha ao carregar detalhes:", error);
    // Se o Id dado para a função for o mesmo do ultimo personagem clicado,
    // então limpa os detalhes do personagem
    // Isso evita bugs caso o usuário clique em outro personagem
    // enquanto o fetch ainda está em andamento
    if (id === state.selectedCharacterId) clearDetail();
  }
}

// Função que recebe as informações de edição e criação e atualiza a tela
// quando um personagem é salvo, seja em modo de criação ou edição
async function reload({ mode, id, name, transferredFromId }: SavedInfo) {
  try {
    // Faz o fetch novamente no reload
    state.characters = await fetchCharacters();
    await loadWeapons();
    renderWeapons();

    // Separa em saved o personagem com a tag owned = 1
    // e que tenham o mesmo id ou nome do personagem salvo,
    // dependendo do modo (edit ou create)
    const saved = state.characters.find(
      (c) => Boolean(c.owned) && (mode === "edit" ? c.id === id : c.name === name));
    // Failsafe do frontend, 
    // caso o personagem não seja encontrado, apenas renderiza a lista novamente
    if (!saved) return renderCharacters();
    // Deleta o personagem do cache para forçar
    // o fetch na próxima vez que ele for selecionado
    state.fullCharCache.delete(saved.id);
    if (transferredFromId !== undefined) state.fullCharCache.delete(transferredFromId);
    // Atualiza o personagem selecionado para o personagem salvo
    state.selectedCharacterId = saved.id;
    // Renderiza a lista de personagens novamente e seleciona o personagem salvo
    renderCharacters();
    // Seleciona o personagem salvo para mostrar os detalhes
    await selectCharacter(saved.id);
  } catch (error) {
    console.error(error);
    showStatus("Personagem salvo, mas a lista não foi atualizada.");
  }
}

async function loadWeapons() {
  const weapons = await fetchWeapons();
  state.weapons = weapons;
  state.fullWeaponCache = new Map();
  const fullWeapons = await Promise.all(weapons.map((weapon) => fetchFullWeapon(weapon.id)));
  state.fullWeaponCache = new Map(fullWeapons.map((weapon) => [weapon.id, weapon] as const));
}

async function reload2(_info: SavedInfo2) {
  try {
    await loadWeapons();
    renderWeapons();
  } catch (error) {
    console.error(error);
    showStatus("Arma salva, mas a lista não foi atualizada.");
  }
}

async function init() {
  // Inicia as abas da interface
  initTabs();
  // Inicializa a aplicação do rooster
  // O selectCharacter é a função que passa o id do clique para o roster
  initRoster(selectCharacter);
  initModal(reload);
  initModal2(reload2);

  // Listener para o botão de adicionar personagem, que abre o modal de criação
  document.getElementById("btn-add-character")?.addEventListener("click", () => {
    const firstchar = state.characters.find((c) => !c.owned);

    if (firstchar && state.activeTab === "Characters") openCreateModal(firstchar.name);
    if (state.activeTab === "Weapons") openCreateWeaponModal();
    if (state.activeTab === "Attachments") openCreateAttachmentModal();
  });
  // Listener para o botão de editar personagem, que abre o modal de edição
  document.getElementById("btn-edit-character")?.addEventListener("click", () => {
    // Procura o personagem selecionado na lista de personagens do state que seja owned
    const character = state.characters.find((char) => char.id === state.selectedCharacterId && char.owned);
    // Se o personagem exite, abre o modal de edição com os dados do personagem
    if (character) openEditModal(character);
  });

  // Renderiza o status inicial (barra de status) da aplicação e a lista de personagens
  renderStats();

  // Try-Catch: Faz o fetch na API para pegar a lista de personagens e renderiza a lista
  try {
    state.characters = await fetchCharacters();
    renderCharacters();
  }
  catch (error) {
    console.error("Falha ao carregar personagens:", error);
    showStatus("Falha ao carregar personagens. Tente recarregar a página.");
  }

  try {
    state.weaponCatalog = new Map(
      (await fetchWeaponsCatalog()).map((weapon) => [weapon.name, weapon] as const),
    );

    await loadWeapons();
    renderWeapons();
  } catch (error) {
    console.error(error);
  }

  // Seta a aba ativa para "characters" ao iniciar a aplicação
  setActiveTab("Weapons");
}

// Inicia a aplicação chamando a função init()
init();