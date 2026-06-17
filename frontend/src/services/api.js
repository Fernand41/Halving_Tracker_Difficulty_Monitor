const BASE_URL = '/api';

async function fetchJSON(endpoint) {
  const res = await fetch(`${BASE_URL}/${endpoint}.php`);
  if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Erreur inconnue');
  return data;
}

export const getBlocks     = () => fetchJSON('blocks');
export const getHalving    = () => fetchJSON('halving');
export const getDifficulty = () => fetchJSON('difficulty');
export const getDifficultyHistory = () => fetchJSON('difficulty-history');