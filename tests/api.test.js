import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  apiRequest,
  buildRecommendQuery,
  getSavedServerUrl,
  normalizeServerUrl,
  saveServerUrl,
} from '../src/api.js';

describe('Хранение и нормализация адреса сервера', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('добавляет http://, если протокол не указан, и убирает лишний слэш', () => {
    expect(normalizeServerUrl('localhost:8000/')).toBe('http://localhost:8000');
    expect(normalizeServerUrl('http://127.0.0')).toBe('http://127.0.0.1:8000');
  });

  it('сохраняет и читает адрес сервера в localStorage', () => {
    saveServerUrl('localhost:8000');
    expect(getSavedServerUrl()).toBe('http://localhost:8000');
  });
});

describe('Формирование параметров подбора и запросы к API', () => {
  it('корректно собирает query-строку для подбора игр', () => {
    const query = buildRecommendQuery({
      players: 4,
      genre: 'вечериночная',
      maxDuration: 40,
      difficulty: '',
    });
    expect(query).toBe('?players=4&genre=%D0%B2%D0%B5%D1%87%D0%B5%D1%80%D0%B8%D0%BD%D0%BE%D1%87%D0%BD%D0%B0%D1%8F&max_duration=40');
  });

  it('выбрасывает ошибку, если адрес сервера не задан', async () => {
    await expect(apiRequest('', '/games')).rejects.toThrow('Сначала укажите адрес сервера');
  });

  it('отправляет запрос на сервер и возвращает JSON', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => [{ id: 1, title: 'Каркассон' }],
    });

    const data = await apiRequest('http://localhost:8000', '/games');
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:8000/games',
      expect.objectContaining({ headers: { 'Content-Type': 'application/json' } })
    );
    expect(data).toEqual([{ id: 1, title: 'Каркассон' }]);
  });
});
