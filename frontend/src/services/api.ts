import type { Character, FullChar, Weapon } from '../types/character';

const API_BASE_URL = '/api';
const API_CHARACTERS_URL = `/characters`;
const API_WEAPONS_URL = `/weapons`;
const API_ATTACHMENTS_URL = `/attachments`;
const API_INVENTORY_URL = `/inventory`;

// Full Char list
export async function fetchCharacters(): Promise<Character[]> {
  try {
    const response = await fetch(`${API_BASE_URL}${API_CHARACTERS_URL}`);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erro HTTP ${response.status}: ${errorText || response.statusText}`);
    }

    const data: Character[] = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Falha ao buscar personagens: ${error.message}`);
    }
    throw new Error('Erro desconhecido ao conectar com a API.');
  }
}

// Full Char details
export async function fetchFullChar(id: number): Promise<FullChar> {
  // const inicio = performance.now();

  const response = await fetch(`${API_BASE_URL}${API_CHARACTERS_URL}/full/${id}`);
  if (!response.ok) {
    throw new Error(`Erro ao buscar detalhes: ${response.status}`);
  }

  const data = await response.json();
  // const fim = performance.now();

  // console.log(`fetchFullChar(${id}) levou ${(fim - inicio).toFixed(2)} ms`, data);
  return data; // <--- Certifique-se de que este return existe e devolve o objeto inteiro!
}

export async function saveCharacter(id: number, payload: Character) {
  const response = await fetch(`${API_BASE_URL}${API_CHARACTERS_URL}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Erro ao salvar personagem: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

export async function fetchWeapons(): Promise<Weapon[]> {
try {
    const response = await fetch(`${API_BASE_URL}${API_WEAPONS_URL}`);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Erro HTTP ${response.status}: ${errorText || response.statusText}`);
    }

    const data: Weapon[] = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Falha ao buscar personagens: ${error.message}`);
    }
    throw new Error('Erro desconhecido ao conectar com a API.');
  }
}