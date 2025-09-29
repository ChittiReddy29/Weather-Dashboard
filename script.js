// javascript
// ======= Configuration =======
const OPENWEATHER_API_KEY = "f0679913e5bf21ccfca0f1beb617bd03";

// ======= DOM References =======
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const cardsContainer = document.getElementById("cardsContainer");
const loadingEl = document.getElementById("loading");
const errorMsg = document.getElementById("errorMsg");
const darkToggle = document.getElementById("darkToggle");
const yearSpan = document.getElementById("year");

// ======= LocalStorage Keys =======
const LS_LAST_SEARCH = "wd_last_search";
const LS_THEME = "wd_theme";

// ======= Footer Year =======
if (yearSpan) {
  yearSpan.textContent = new Date().getFullYear();
}

// ======= Helpers =======
function showLoading(show = true) {
  if (loadingEl) {
    loadingEl.classList.toggle("hidden", !show);
  }
}

function showError(message = "") {
  if (!errorMsg) return;
  if (!message) {
    errorMsg.classList.add("hidden");
    errorMsg.textContent = "";
    return;
  }
  errorMsg.textContent = message;
  errorMsg.classList.remove("hidden");
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}


async function fetchWeatherForCity(city) {
  if (!OPENWEATHER_API_KEY) {
    throw new Error("No OpenWeather API key provided.");
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&appid=${OPENWEATHER_API_KEY}&units=metric`;

  const resp = await fetch(url);
  if (!resp.ok) {
    const errData = await resp.json().catch(() => ({}));
    const message = errData.message ? errData.message : `HTTP ${resp.status}`;
    throw new Error(message);
  }
  return resp.json();
}

// ======= Render Weather Card =======
function renderWeatherCard(data) {
  const card = el("article", "card");

  const meta = el("div", "meta");
  const city = el("div", "city", `${data.name}, ${data.sys?.country || ""}`);
  const temp = el("div", "temp", `${Math.round(data.main.temp)}°C`);
  meta.appendChild(city);
  meta.appendChild(temp);

  const desc = el("div", "desc", data.weather?.[0]?.description || "—");
  const sub = el(
    "div",
    "subtle",
    `Feels like ${Math.round(data.main.feels_like)}°C • Humidity ${data.main.humidity}%`
  );

  const other = el("div", "");
  other.innerHTML = `
    <p class="subtle">Wind: ${data.wind?.speed ?? "—"} m/s • Pressure: ${data.main?.pressure ?? "—"} hPa</p>
  `;

  card.appendChild(meta);
  card.appendChild(desc);
  card.appendChild(sub);
  card.appendChild(other);

  return card;
}

// ======= Search & Display =======
async function searchAndDisplay(city, { saveToHistory = true } = {}) {
  showError("");
  showLoading(true);

  try {
    const data = await fetchWeatherForCity(city);
    const card = renderWeatherCard(data);

    // Insert card at the top
    if (cardsContainer) {
      cardsContainer.insertBefore(card, cardsContainer.firstChild);
    }

    if (saveToHistory) {
      localStorage.setItem(LS_LAST_SEARCH, city);
    }
  } catch (err) {
    showError(`Could not fetch weather: ${err.message}`);
  } finally {
    showLoading(false);
  }
}

// ======= Form Handling =======
if (searchForm) {
  searchForm.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const city = cityInput.value.trim();
    if (!city) return;
    searchAndDisplay(city);
    cityInput.value = "";
  });
}

// ======= Theme Handling =======
function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }

  if (darkToggle) {
    darkToggle.checked = theme === "dark";
  }

  localStorage.setItem(LS_THEME, theme);
}

if (darkToggle) {
  darkToggle.addEventListener("change", () => {
    applyTheme(darkToggle.checked ? "dark" : "light");
  });
}

// ======= Initialize App =======
(function init() {
  // Apply saved theme
  const savedTheme = localStorage.getItem(LS_THEME) || "light";
  applyTheme(savedTheme);

  // Load last searched city if available
  const last = localStorage.getItem(LS_LAST_SEARCH);
  if (last) {
    searchAndDisplay(last, { saveToHistory: false });
  }
})();

