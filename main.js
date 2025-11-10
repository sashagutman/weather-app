const KEY = "636502d168178b7c945c4ced5008fc24";

// елементы со страницы
const form = document.getElementById("weatherForm");
const input = document.getElementById("inputCity");
const btn = document.getElementById("searchBtn");

const cityElement = document.getElementById("city");
const tempElement = document.getElementById("temperature");
const descElement = document.getElementById("description");
const iconElement = document.getElementById("weather-icon");

const errorElement = document.getElementById("errorMessage");
const loadingElement = document.getElementById("loading");
const forecastList = document.getElementById("forecast");

// показать/скрыть лоадер и заблокировать кнопку
function setLoading(on) {
  btn.disabled = on;
  loadingElement.hidden = !on; 
}

// аккуратно показать ошибку и очистить старые данные
function showError(msg) {
  errorElement.textContent = msg || "Error";
  cityElement.textContent = "";
  tempElement.textContent = "";
  descElement.textContent = "";
  iconElement.src = "";
  iconElement.alt = "";
  forecastList.innerHTML = "";
}

// формат для дат в карточках прогноза
function formatDate(isoDate) {
  // isoDate вида "YYYY-MM-DD"
  const d = new Date(isoDate);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

// загрузить и показать погоду
async function loadWeather(city) {
  const q = city.trim();
  if (!q) return showError("Enter a city name");

  setLoading(true);
  errorElement.textContent = "";

  try {
    // текущая погода по названию
    const nowRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&units=metric&lang=en&appid=${KEY}`
    );
    const now = await nowRes.json();
    if (!nowRes.ok) {
      throw new Error(now?.message || "City not found");
    }

    cityElement.textContent = `${now.name}${now.sys?.country ? ", " + now.sys.country : ""}`;
    tempElement.textContent = `${Math.round(now.main?.temp ?? 0)}°C`;
    descElement.textContent = now.weather?.[0]?.description || "";

    const nowIcon = now.weather?.[0]?.icon;
    if (nowIcon) {
      iconElement.src = `https://openweathermap.org/img/wn/${nowIcon}@2x.png`;
      iconElement.alt = now.weather?.[0]?.description || "Weather icon";
    } else {
      iconElement.src = "";
      iconElement.alt = "";
    }

    // прогноз по координатам (каждые 3 часа)
    const { lat, lon } = now.coord || {};
    if (typeof lat !== "number" || typeof lon !== "number") {
      throw new Error("Coordinates are missing");
    }

    const fcRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&lang=en&appid=${KEY}`
    );
    const fc = await fcRes.json();
    if (!fcRes.ok || !Array.isArray(fc.list)) {
      throw new Error(fc?.message || "Failed to retrieve forecast");
    }

    // сгруппируем 3-часовые точки по дате
    const groups = {};
    for (const item of fc.list) {
      const day = (item.dt_txt || "").slice(0, 10);
      if (!day) continue;
      (groups[day] ||= []).push(item);
    }

    // берём первые 5 дат
    const entries = Object.entries(groups).slice(0, 5);

    let html = "";
    for (const [date, arr] of entries) {
      // min/max по температуре
      let min = Infinity, max = -Infinity;
      for (const p of arr) {
        if (typeof p.main?.temp_min === "number" && p.main.temp_min < min) min = p.main.temp_min;
        if (typeof p.main?.temp_max === "number" && p.main.temp_max > max) max = p.main.temp_max;
      }

      // точка ближе всего к 12:00
      const target = `${date} 12:00:00`;
      let best = arr[0], bestDiff = Infinity;
      for (const p of arr) {
        const diff = Math.abs((p.dt_txt || "").localeCompare(target));
        if (diff < bestDiff) { best = p; bestDiff = diff; }
      }

      const icon = best?.weather?.[0]?.icon || "";
      const text = best?.weather?.[0]?.description || "";

      html += `
        <li class="forecast-item">
          <div class="date">${formatDate(date)}</div>
          <img class="icon" src="${icon ? `https://openweathermap.org/img/wn/${icon}@2x.png` : ""}" alt="${text}" width="64" height="64"/>
          <div class="summary">${text}</div>
          <div class="range">max ${isFinite(max) ? Math.round(max) : "-"}° · min ${isFinite(min) ? Math.round(min) : "-"}°</div>
        </li>
      `;
    }

    forecastList.innerHTML = html;
    document.title = `Weather — ${now.name || q}`;
  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
}

// при отправке формы (Enter или клик)
form.addEventListener("submit", (e) => {
  e.preventDefault();
  loadWeather(input.value);
});

input.value = "Tel Aviv";
loadWeather("Tel Aviv");
