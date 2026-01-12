// script.js — integração com Open‑Meteo (Geocoding + Forecast)

const el = (typeof document !== 'undefined') ? {
  search: document.getElementById('search'),
  btnSearch: document.getElementById('btn-search'),
  btnLocate: document.getElementById('btn-locate'),
  result: document.getElementById('result'),
  place: document.getElementById('place'),
  time: document.getElementById('time'),
  icon: document.getElementById('icon'),
  temperature: document.getElementById('temperature'),
  description: document.getElementById('description'),
  forecast: document.getElementById('forecast'),
  message: document.getElementById('message'),
} : {};

const GEO_API = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';

// Mapeamento simples de weathercode para descrição + emoji
export const WEATHER_MAP = {
  0: ['Céu limpo', '☀️'],
  1: ['Poucas nuvens', '🌤️'],
  2: ['Parcialmente nublado', '⛅'],
  3: ['Nublado', '☁️'],
  45: ['Neblina', '🌫️'],
  48: ['Deposito de gelo', '🌫️'],
  51: ['Chuvisco leve', '🌦️'],
  53: ['Chuvisco moderado', '🌦️'],
  55: ['Chuvisco forte', '🌧️'],
  61: ['Chuva fraca', '🌧️'],
  63: ['Chuva moderada', '🌧️'],
  65: ['Chuva forte', '⛈️'],
  71: ['Neve fraca', '🌨️'],
  73: ['Neve', '🌨️'],
  75: ['Neve forte', '❄️'],
  80: ['Chuva de passagem', '🌧️'],
  95: ['Tempestade', '⛈️'],
}

export function showMessage(msg, isError = false) {
  el.message.textContent = msg;
  el.message.style.color = isError ? '#ffb4b4' : '#cfe8ff';
}

export function clearMessage() {
  el.message.textContent = '';
}

export async function searchByName(name) {
  showMessage('Buscando cidade...');
  try {
    const url = `${GEO_API}?name=${encodeURIComponent(name)}&count=5&language=pt`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro na geocoding API');
    const data = await res.json();
    clearMessage();
    if (!data.results || data.results.length === 0) {
      showMessage('Cidade não encontrada', true);
      return null;
    }
    // pegar a primeira
    return data.results[0];
  } catch (err) {
    showMessage('Falha ao buscar cidade', true);
    console.error(err);
    return null;
  }
}

// Lightweight in-memory cache to avoid redundant requests for same coords
const _forecastCache = new Map();

function _validateCoords(lat, lon) {
  const nlat = Number(lat);
  const nlon = Number(lon);
  if (!Number.isFinite(nlat) || !Number.isFinite(nlon)) throw new TypeError('latitude e longitude devem ser números');
  if (nlat < -90 || nlat > 90 || nlon < -180 || nlon > 180) throw new RangeError('latitude ou longitude fora do intervalo válido');
  return [nlat, nlon];
}

async function fetchWithTimeout(url, timeout = 8000, signal) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', () => controller.abort(), { once: true });
  }
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res;
  } finally {
    clearTimeout(id);
  }
}

/**
 * Busca a previsão do Open‑Meteo para coordenadas geográficas.
 *
 * Valida coordenadas, suporta timeout e abort signal, e usa cache em memória
 * para evitar chamadas redundantes.
 *
 * @async
 * @function getWeather
 * @param {number|string} lat - Latitude (numérico ou string convertível). Ex.: 38.72
 * @param {number|string} lon - Longitude (numérico ou string convertível). Ex.: -9.14
 * @param {Object} [options] - Opções adicionais.
 * @param {number} [options.timeout=8000] - Tempo máximo em ms antes de abortar a requisição.
 * @param {string} [options.daily='weathercode,temperature_2m_max,temperature_2m_min'] - Campos diários solicitados.
 * @param {boolean} [options.current_weather=true] - Incluir dados de clima atual.
 * @param {string} [options.timezone='auto'] - Timezone para formatação da resposta.
 * @param {AbortSignal} [options.signal] - Sinal externo para abortar a requisição.
 * @returns {Promise<Object>} - Resolve com o objeto JSON retornado pela API Open‑Meteo.
 * @throws {TypeError} - Se `lat` ou `lon` não puderem ser convertidos para número.
 * @throws {RangeError} - Se `lat`/`lon` estiverem fora dos intervalos válidos.
 * @throws {Error} - Em caso de erro HTTP (status !== 2xx) ou timeout/abort.
 *
 * @example
 * import { getWeather } from './script.js';
 *
 * (async () => {
 *   try {
 *     const data = await getWeather(38.72, -9.14, { timeout: 5000 });
 *     console.log(data.current_weather);
 *   } catch (err) {
 *     console.error('Falha ao buscar clima:', err);
 *   }
 * })();
 *
 * @notes
 * - Use `fetchWeather` (wrapper) na UI para manter mensagens de interface e retornar `null` em falhas.
 */
export async function getWeather(lat, lon, { timeout = 8000, daily = 'weathercode,temperature_2m_max,temperature_2m_min', current_weather = true, timezone = 'auto', signal } = {}) {
  const [nlat, nlon] = _validateCoords(lat, lon);
  const cacheKey = `${nlat}:${nlon}:${daily}:${current_weather}:${timezone}`;
  if (_forecastCache.has(cacheKey)) return _forecastCache.get(cacheKey);

  const params = new URLSearchParams({
    latitude: nlat,
    longitude: nlon,
    current_weather: current_weather ? 'true' : 'false',
    timezone,
    daily,
  });
  const url = `${FORECAST_API}?${params.toString()}`;

  const res = await fetchWithTimeout(url, timeout, signal);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Forecast API error: ${res.status} ${res.statusText} ${text}`);
  }
  const data = await res.json();
  // Basic validation
  if (!data) throw new Error('Resposta vazia da Forecast API');

  _forecastCache.set(cacheKey, data);
  return data;
}

// Backwards-compatible wrapper that maintains UI messages and returns null on failure
export async function fetchWeather(lat, lon) {
  showMessage('Buscando clima...');
  try {
    const data = await getWeather(lat, lon);
    clearMessage();
    return data;
  } catch (err) {
    showMessage('Falha ao obter clima', true);
    console.error(err);
    return null;
  }
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function showCurrent(placeName, current) {
  el.place.textContent = placeName;
  el.time.textContent = `Última leitura: ${new Date(current.time).toLocaleString()}`;
  const code = current.weathercode;
  const map = WEATHER_MAP[code] || ['Indefinido', '❓'];
  el.icon.textContent = map[1];
  el.temperature.textContent = `${Math.round(current.temperature)}°C`;
  el.description.textContent = `${map[0]} • vento ${current.windspeed} km/h`;
  el.result.classList.remove('hidden');
}

export function showForecast(daily) {
  el.forecast.innerHTML = '';
  const { time, weathercode, temperature_2m_max, temperature_2m_min } = daily;
  for (let i = 0; i < time.length; i++) {
    const day = document.createElement('div');
    day.className = 'card';
    const map = WEATHER_MAP[weathercode[i]] || ['—', '❓'];
    day.innerHTML = `
      <div class="day">${formatDate(time[i])}</div>
      <div class="icon">${map[1]}</div>
      <div class="mini">${map[0]}</div>
      <div class="mini">${Math.round(temperature_2m_min[i])}° / ${Math.round(temperature_2m_max[i])}°</div>
    `;
    el.forecast.appendChild(day);
  }
}

export async function handleSearch(name) {
  if (!name) return showMessage('Digite o nome de uma cidade', true);
  const city = await searchByName(name);
  if (!city) return;
  const data = await fetchWeather(city.latitude, city.longitude);
  if (!data) return;
  showCurrent(`${city.name}${city.country ? ', ' + city.country : ''}`, data.current_weather);
  if (data.daily) showForecast(data.daily);
}

export async function handleLocate() {
  if (!navigator.geolocation) return showMessage('Geolocalização não suportada', true);
  showMessage('Obtendo sua localização...');
  navigator.geolocation.getCurrentPosition(async pos => {
    clearMessage();
    const { latitude, longitude } = pos.coords;
    const data = await fetchWeather(latitude, longitude);
    if (!data) return;
    showCurrent(`Minha posição (${latitude.toFixed(3)}, ${longitude.toFixed(3)})`, data.current_weather);
    if (data.daily) showForecast(data.daily);
  }, err => {
    showMessage('Permissão negada ou erro ao obter localização', true);
  });
}
// Eventos
el.btnSearch.addEventListener('click', () => handleSearch(el.search.value.trim()));
el.search.addEventListener('keydown', e => { if (e.key === 'Enter') handleSearch(el.search.value.trim()); });
el.btnLocate.addEventListener('click', handleLocate);

// Carregamento inicial: exemplo de cidade padrão
handleSearch('Canoas');
