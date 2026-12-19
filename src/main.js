import {
  apiRequest,
  buildRecommendQuery,
  getSavedServerUrl,
  saveServerUrl,
} from './api.js';

const urlInput = document.getElementById('server-url');
const saveUrlBtn = document.getElementById('save-url-btn');
const statusEl = document.getElementById('server-status');
const gamesListEl = document.getElementById('games-list');
const recommendForm = document.getElementById('recommend-form');
const randomBtn = document.getElementById('random-btn');
const loadAllBtn = document.getElementById('load-all-btn');
const addGameForm = document.getElementById('add-game-form');

function setStatus(text, type = '') {
  statusEl.textContent = text;
  statusEl.className = `status ${type}`.trim();
}

function renderGames(games) {
  const list = Array.isArray(games) ? games : [games];
  if (!list.length) {
    gamesListEl.innerHTML = '<p>Подходящих игр не найдено.</p>';
    return;
  }
  gamesListEl.innerHTML = list
    .map(
      (g) => `
      <div class="game-item">
        <div>
          <strong>${g.title}</strong> (${g.genre})<br/>
          <small>Игроков: ${g.min_players}–${g.max_players} | Время: ${g.duration_minutes} мин | Сложность: ${g.difficulty}</small>
        </div>
        <button class="danger" data-delete-id="${g.id}">Удалить</button>
      </div>
    `
    )
    .join('');
}

async function checkConnection() {
  const url = getSavedServerUrl();
  if (!url) return;
  try {
    const res = await apiRequest(url, '/health');
    if (res.status === 'ok') {
      setStatus(`Подключено к ${url}`, 'ok');
      const allGames = await apiRequest(url, '/games');
      renderGames(allGames);
    }
  } catch (err) {
    setStatus(`Нет соединения с ${url}: ${err.message}`, 'err');
  }
}

saveUrlBtn.addEventListener('click', () => {
  const saved = saveServerUrl(urlInput.value);
  urlInput.value = saved;
  checkConnection();
});

loadAllBtn.addEventListener('click', async () => {
  try {
    const games = await apiRequest(getSavedServerUrl(), '/games');
    renderGames(games);
  } catch (err) {
    setStatus(err.message, 'err');
  }
});

recommendForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const query = buildRecommendQuery({
    players: document.getElementById('players').value,
    genre: document.getElementById('genre').value,
    maxDuration: document.getElementById('max-duration').value,
    difficulty: document.getElementById('difficulty').value,
  });
  try {
    const games = await apiRequest(getSavedServerUrl(), `/games/recommend${query}`);
    renderGames(games);
  } catch (err) {
    setStatus(err.message, 'err');
  }
});

randomBtn.addEventListener('click', async () => {
  const query = buildRecommendQuery({
    players: document.getElementById('players').value,
    genre: document.getElementById('genre').value,
    maxDuration: document.getElementById('max-duration').value,
    difficulty: document.getElementById('difficulty').value,
  });
  try {
    const game = await apiRequest(getSavedServerUrl(), `/games/random${query}`);
    renderGames(game);
  } catch (err) {
    setStatus(err.message, 'err');
  }
});

addGameForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('new-title').value,
    genre: document.getElementById('new-genre').value,
    min_players: Number(document.getElementById('new-min').value),
    max_players: Number(document.getElementById('new-max').value),
    duration_minutes: Number(document.getElementById('new-duration').value),
    difficulty: document.getElementById('new-difficulty').value,
  };
  try {
    await apiRequest(getSavedServerUrl(), '/games', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    addGameForm.reset();
    const games = await apiRequest(getSavedServerUrl(), '/games');
    renderGames(games);
  } catch (err) {
    setStatus(err.message, 'err');
  }
});

gamesListEl.addEventListener('click', async (e) => {
  const id = e.target.getAttribute('data-delete-id');
  if (!id) return;
  try {
    await apiRequest(getSavedServerUrl(), `/games/${id}`, { method: 'DELETE' });
    const games = await apiRequest(getSavedServerUrl(), '/games');
    renderGames(games);
  } catch (err) {
    setStatus(err.message, 'err');
  }
});

const initialUrl = getSavedServerUrl();
if (initialUrl) {
  urlInput.value = initialUrl;
  checkConnection();
}
