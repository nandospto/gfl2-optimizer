# GFL2 Optimizer

Aplicação full-stack para gerenciamento de conta, inventário e otimização de equipamentos e attachments de personagens do jogo **Girls' Frontline 2: Exilium**.

---

## Funcionalidades Planejadas e Implementadas

O sistema é dividido em quatro abas principais com persistência em banco de dados:

* **Personagens:** Visualização do elenco da conta, gerenciamento de armas equipadas, acesso direto à edição/adição de attachments da arma e atualização de status.
* **Equipamentos (Armas):** Grade de armas da conta, adição de novas armas baseadas no catálogo oficial do jogo, modal de edição de atributos e navegação integrada para os attachments equipados.
* **Attachments:** Grade de attachments da conta, cadastro de novos itens vinculados aos conjuntos (*sets*) e tipos permitidos por classe de arma, e edição de sub-atributos.
* **Inventário:** Grade de visualização e controle de quantidades dos recursos e itens da conta.

---

## Stack Tecnológica

* **Backend:** Go (API REST)
* **Frontend:** TypeScript, Vite (Proxy configurado para a API local)
* **Banco de Dados:** SQLite

---

## Estrutura do Projeto

```text
gfl2-optimizer/
├── backend/          # API REST em Go, regras de negócio e conexão com SQLite
├── frontend/         # Interface web em TypeScript + Vite
├── db/               # Arquivo do banco SQLite (.db) e scripts SQL de migração/catálogo
├── Makefile          # Automação de build e execução do servidor
└── .gitignore        # Exclusão de binários, node_modules, dist e bancos locais
```

---

## Modelo de Dados (SQLite)

O banco de dados utiliza chaves estrangeiras e *triggers* para garantir a integridade dos dados do jogo:

* **Catálogos Base:** `character_catalog`, `weapon_catalog`, `set_catalog` e `weapon_allowed_attachment_type`.
* **Dados da Conta:** `character`, `weapon`, `attachment`, `weapon_attachment` e `inventory`.
* **Validações Automáticas:** *Triggers* no SQLite validam na inserção e atualização se o tipo de *attachment* é compatível com a classe da arma equipada.

---

## Como Executar Localmente

### Pré-requisitos
* [Go](https://go.dev) instalado
* [Node.js](https://nodejs.org) e `npm` instalados
* SQLite3 (opcional, para inspeção manual do banco)

### 1. Iniciar o Backend (API)
Na pasta `backend` (ou pela raiz usando o `Makefile`):

```bash
cd backend
go run .
```
A API ficará disponível por padrão em `http://localhost:8080`.

### 2. Iniciar o Frontend
Em outro terminal, acesse a pasta `frontend`, instale as dependências e inicie o servidor de desenvolvimento:

```bash
cd frontend
npm install
npm run dev
```
Acesse a interface web pelo endereço exibido no terminal (geralmente `http://localhost:5173`).

---

## Build para Produção

Para gerar os arquivos estáticos do frontend e o binário do backend:

```bash
# Frontend
cd frontend
npm run build

# Backend
cd ../backend
go build -o gfl2-optimizer .
```
