const STORAGE_KEY = 'board_game_server_url';

export function normalizeServerUrl(url) {
  const trimmed = (url || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed)) {
    return `http://${trimmed}`;
  }
  return trimmed;
}

export function getSavedServerUrl() {
  return localStorage.getItem(STORAGE_KEY) || '';
}

export function saveServerUrl(url) {
  const normalized = normalizeServerUrl(url);
  localStorage.setItem(STORAGE_KEY, normalized);
  return normalized;
}

export function buildRecommendQuery({ players, genre, maxDuration, difficulty }) {
  const params = new URLSearchParams();
  if (players) params.set('players', String(players));
  if (genre) params.set('genre', genre.trim());
  if (maxDuration) params.set('max_duration', String(maxDuration));
  if (difficulty) params.set('difficulty', difficulty.trim());
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export async function apiRequest(baseUrl, path, options = {}) {
  const cleanBase = normalizeServerUrl(baseUrl);
  if (!cleanBase) {
    throw new Error('Сначала укажите адрес сервера');
  }
  const response = await fetch(`${cleanBase}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`Ошибка сервера: ${response.status}`);
  }
  if (response.status === 204) {
    return null;
  }
  return response.json();
}
