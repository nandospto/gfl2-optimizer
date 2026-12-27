import type { Character } from '../types/character';

const API_BASE_URL = '/api';

export async function fetchCharacters(): Promise<Character[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/characters`);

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
