/* ─────────────────────────────────────────
   WEATHER APP — Pasang Tamang
   script.js — OpenWeather API
───────────────────────────────────────── */

const API_KEY = 'f3a583d59cac1faed6b9d393a09eb975';
const BASE    = 'https://api.openweathermap.org/data/2.5';

// ── DOM refs ──
const searchInput    = document.getElementById('searchInput');
const searchBtn      = document.getElementById('searchBtn');
const errorMsg       = document.getElementById('errorMsg');
const loading        = document.getElementById('loading');
const weatherContent = document.getElementById('weatherContent');
const defaultState   = document.getElementById('defaultState');

// ── Weather icon map ──
const weatherIcons = {
  '01d': '☀️',  '01n': '🌙',
  '02d': '🌤️', '02n': '🌤️',
  '03d': '⛅',  '03n': '⛅',
  '04d': '☁️',  '04n': '☁️',
  '09d': '🌧️', '09n': '🌧️',
  '10d': '🌦️', '10n': '🌦️',
  '11d': '⛈️',  '11n': '⛈️',
  '13d': '❄️',  '13n': '❄️',
  '50d': '🌫️', '50n': '🌫️',
};

function getIcon(code) {
  return weatherIcons[code] || '🌡️';
}

// ── Day names ──
const dayNames  = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatDate(timestamp) {
  const d = new Date(timestamp * 1000);
  return `${dayNames[d.getDay()]}, ${monthNames[d.getMonth()]} ${d.getDate()}`;
}

function formatTime(timestamp) {
  const d = new Date(timestamp * 1000);
  let h = d.getHours();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h} ${ampm}`;
}

// ── Show/hide helpers ──
function showLoading() {
  loading.classList.add('show');
  errorMsg.classList.remove('show');
  weatherContent.classList.add('hidden');
  defaultState.classList.add('hidden');
  searchBtn.disabled = true;
}

function hideLoading() {
  loading.classList.remove('show');
  searchBtn.disabled = false;
}

function showError(msg) {
  hideLoading();
  errorMsg.textContent = msg;
  errorMsg.classList.add('show');
  defaultState.classList.remove('hidden');
}

function showWeather() {
  hideLoading();
  errorMsg.classList.remove('show');
  weatherContent.classList.remove('hidden');
  defaultState.classList.add('hidden');
}

// ── Main search ──
async function searchWeather() {
  const city = searchInput.value.trim();
  if (!city) {
    searchInput.focus();
    searchInput.style.borderColor = '#ef5350';
    setTimeout(() => searchInput.style.borderColor = '', 800);
    return;
  }

  showLoading();

  try {
    // Fetch current weather
    const currentRes = await fetch(
      `${BASE}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );

    if (!currentRes.ok) {
      if (currentRes.status === 404) {
        showError('❌ City not found! Check spelling and try again.');
      } else {
        showError('⚠️ Something went wrong. Please try again.');
      }
      return;
    }

    const current = await currentRes.json();

    // Fetch 5-day forecast
    const forecastRes = await fetch(
      `${BASE}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
    );
    const forecast = await forecastRes.json();

    renderWeather(current, forecast);
    showWeather();

  } catch (err) {
    showError('⚠️ Network error. Check your connection and try again.');
  }
}

// ── Render everything ──
function renderWeather(current, forecast) {
  // ── Main card ──
  const icon = getIcon(current.weather[0].icon);
  const desc = current.weather[0].description;
  const temp = Math.round(current.main.temp);
  const feels = Math.round(current.main.feels_like);

  document.getElementById('cityName').textContent =
    `${current.name}, ${current.sys.country}`;
  document.getElementById('cityDate').textContent =
    formatDate(current.dt);
  document.getElementById('mainIcon').textContent = icon;
  document.getElementById('mainTemp').textContent = temp;
  document.getElementById('mainDesc').textContent = desc;
  document.getElementById('feelsLike').textContent = `Feels like ${feels}°`;

  document.getElementById('humidity').textContent =
    `${current.main.humidity}%`;
  document.getElementById('wind').textContent =
    `${Math.round(current.wind.speed * 3.6)} km/h`;
  document.getElementById('pressure').textContent =
    `${current.main.pressure} hPa`;
  document.getElementById('visibility').textContent =
    `${(current.visibility / 1000).toFixed(1)} km`;
  document.getElementById('sunrise').textContent =
    formatTime(current.sys.sunrise);
  document.getElementById('sunset').textContent =
    formatTime(current.sys.sunset);

  // Change bg gradient based on weather
  const weatherId = current.weather[0].id;
  const app = document.getElementById('app');
  if (weatherId >= 200 && weatherId < 300) {
    document.body.style.background = 'linear-gradient(160deg, #455a64, #37474f, #263238)';
  } else if (weatherId >= 300 && weatherId < 600) {
    document.body.style.background = 'linear-gradient(160deg, #546e7a, #607d8b, #78909c)';
  } else if (weatherId >= 600 && weatherId < 700) {
    document.body.style.background = 'linear-gradient(160deg, #e3f2fd, #e8eaf6, #f3e5f5)';
  } else if (weatherId === 800) {
    document.body.style.background = 'linear-gradient(160deg, #e3f2fd, #bbdefb, #90caf9)';
  } else {
    document.body.style.background = 'linear-gradient(160deg, #cfd8dc, #b0bec5, #90a4ae)';
  }

  // ── Hourly (next 8 x 3hr slots) ──
  const hourlyItems = forecast.list.slice(0, 8);
  const hourlyHTML = hourlyItems.map((item, i) => {
    const hIcon = getIcon(item.weather[0].icon);
    const hTemp = Math.round(item.main.temp);
    const hTime = i === 0 ? 'Now' : formatTime(item.dt);
    return `
      <div class="hour-card ${i === 0 ? 'now' : ''}">
        <div class="hour-time">${hTime}</div>
        <span class="hour-icon">${hIcon}</span>
        <div class="hour-temp">${hTemp}°</div>
      </div>
    `;
  }).join('');
  document.getElementById('hourlyScroll').innerHTML = hourlyHTML;

  // ── 5-day forecast (one entry per day at noon) ──
  const dailyMap = {};
  forecast.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const dayKey = date.toDateString();
    if (!dailyMap[dayKey]) {
      dailyMap[dayKey] = { items: [] };
    }
    dailyMap[dayKey].items.push(item);
  });

  const days = Object.keys(dailyMap).slice(0, 5);
  const forecastHTML = days.map((dayKey, i) => {
    const dayItems = dailyMap[dayKey].items;
    // Use midday reading or first available
    const rep = dayItems.find(it => {
      const h = new Date(it.dt * 1000).getHours();
      return h >= 11 && h <= 14;
    }) || dayItems[0];

    const temps = dayItems.map(it => it.main.temp);
    const high = Math.round(Math.max(...temps));
    const low  = Math.round(Math.min(...temps));
    const fIcon = getIcon(rep.weather[0].icon);
    const fDesc = rep.weather[0].description;

    const d = new Date(dayKey);
    const label = i === 0 ? 'Today' : dayNames[d.getDay()];

    return `
      <div class="forecast-item">
        <span class="fc-day">${label}</span>
        <span class="fc-icon">${fIcon}</span>
        <span class="fc-desc">${fDesc}</span>
        <div class="fc-temps">
          <span class="fc-high">${high}°</span>
          <span class="fc-low">${low}°</span>
        </div>
      </div>
    `;
  }).join('');
  document.getElementById('forecastList').innerHTML = forecastHTML;
}

// ── Event listeners ──
searchBtn.addEventListener('click', searchWeather);

searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') searchWeather();
});

// Clear error on type
searchInput.addEventListener('input', () => {
  errorMsg.classList.remove('show');
  searchInput.style.borderColor = '';
});

// ── Load Kathmandu by default ──
window.addEventListener('load', () => {
  searchInput.value = 'Kathmandu';
  searchWeather();
});
