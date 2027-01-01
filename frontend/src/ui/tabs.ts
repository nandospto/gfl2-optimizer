import { state } from "../state.ts";
export type TabId = "Characters" | "Weapons" | "Attachments" | "Inventory";

export function setActiveTab(tab: TabId) {
  document.querySelectorAll<HTMLButtonElement>(".gfl-tab").forEach((el) => {
    el.setAttribute("aria-selected", String(el.dataset.tab === tab));
  });

  console.clear();
  document.querySelectorAll<HTMLElement>("[data-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tab;
    console.log(panel);
  });

  syncAddButton(tab);
}

export function initTabs() {
  document.querySelectorAll<HTMLButtonElement>(".gfl-tab").forEach((el) => {
    el.addEventListener("click", () => setActiveTab(el.dataset.tab as TabId));
  });
}

function syncAddButton(tab: TabId) {
  const addBtn = document.getElementById("btn-add-character") as HTMLButtonElement;
  state.activeTab = tab;
  addBtn.textContent = `+ ${tab}`;
  addBtn.disabled = false;
}