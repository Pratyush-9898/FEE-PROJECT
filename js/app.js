/* ===================================
   Weather App — JavaScript Application
   ===================================
   Demonstrates:
   - DOM Manipulation
   - Event Handling
   - Form Validation
   - Fetch API with async/await
   - localStorage for recent searches
   ================================== */

// ============ CONFIGURATION ============
const CONFIG = {
    // Open-Meteo APIs — completely free, no API key required!
    GEO_URL: 'https://geocoding-api.open-meteo.com/v1/search',
    WEATHER_URL: 'https://api.open-meteo.com/v1/forecast',
    MAX_RECENT: 6,
    STORAGE_KEY: 'weatherApp_recentCities',
};

// WMO Weather Codes → descriptions & icons (mapping)
const WMO_CODES = {
    0: { desc: 'Clear Sky', icon: '☀️', theme: 'clear', bg: 'sunny' },
    1: { desc: 'Mainly Clear', icon: '🌤️', theme: 'clear', bg: 'sunny' },
    2: { desc: 'Partly Cloudy', icon: '⛅', theme: 'clouds', bg: 'cloudy' },
    3: { desc: 'Overcast', icon: '☁️', theme: 'clouds', bg: 'cloudy' },
    45: { desc: 'Fog', icon: '🌫️', theme: 'mist', bg: 'misty' },
    48: { desc: 'Depositing Rime Fog', icon: '🌫️', theme: 'mist', bg: 'misty' },
    51: { desc: 'Light Drizzle', icon: '🌦️', theme: 'rain', bg: 'rainy' },
    53: { desc: 'Moderate Drizzle', icon: '🌦️', theme: 'rain', bg: 'rainy' },
    55: { desc: 'Dense Drizzle', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    56: { desc: 'Freezing Light Drizzle', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    57: { desc: 'Freezing Dense Drizzle', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    61: { desc: 'Slight Rain', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    63: { desc: 'Moderate Rain', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    65: { desc: 'Heavy Rain', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    66: { desc: 'Freezing Light Rain', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    67: { desc: 'Freezing Heavy Rain', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    71: { desc: 'Slight Snow', icon: '🌨️', theme: 'snow', bg: 'snowy' },
    73: { desc: 'Moderate Snow', icon: '🌨️', theme: 'snow', bg: 'snowy' },
    75: { desc: 'Heavy Snow', icon: '❄️', theme: 'snow', bg: 'snowy' },
    77: { desc: 'Snow Grains', icon: '❄️', theme: 'snow', bg: 'snowy' },
    80: { desc: 'Slight Rain Showers', icon: '🌦️', theme: 'rain', bg: 'rainy' },
    81: { desc: 'Moderate Rain Showers', icon: '🌧️', theme: 'rain', bg: 'rainy' },
    82: { desc: 'Violent Rain Showers', icon: '⛈️', theme: 'rain', bg: 'rainy' },
    85: { desc: 'Slight Snow Showers', icon: '🌨️', theme: 'snow', bg: 'snowy' },
    86: { desc: 'Heavy Snow Showers', icon: '❄️', theme: 'snow', bg: 'snowy' },
    95: { desc: 'Thunderstorm', icon: '⛈️', theme: 'thunderstorm', bg: 'stormy' },
    96: { desc: 'Thunderstorm with Slight Hail', icon: '⛈️', theme: 'thunderstorm', bg: 'stormy' },
    99: { desc: 'Thunderstorm with Heavy Hail', icon: '⛈️', theme: 'thunderstorm', bg: 'stormy' },
};

// ============ DOM ELEMENTS ============
const DOM = {
    // Search
    searchForm: document.getElementById('searchForm'),
    cityInput: document.getElementById('cityInput'),
    searchBtn: document.getElementById('searchBtn'),
    validationMsg: document.getElementById('validationMsg'),

    // Sections
    loadingState: document.getElementById('loadingState'),
    errorState: document.getElementById('errorState'),
    weatherDisplay: document.getElementById('weatherDisplay'),
    recentSection: document.getElementById('recentSection'),

    // Error
    errorMsg: document.getElementById('errorMsg'),
    retryBtn: document.getElementById('retryBtn'),

    // Weather Data
    cityName: document.getElementById('cityName'),
    countryCode: document.getElementById('countryCode'),
    weatherDate: document.getElementById('weatherDate'),
    weatherDesc: document.getElementById('weatherDesc'),
    weatherIcon: document.getElementById('weatherIcon'),
    temperature: document.getElementById('temperature'),
    feelsLike: document.getElementById('feelsLike'),
    tempHigh: document.getElementById('tempHigh'),
    tempLow: document.getElementById('tempLow'),
    humidity: document.getElementById('humidity'),
    humidityBar: document.getElementById('humidityBar'),
    windSpeed: document.getElementById('windSpeed'),
    pressure: document.getElementById('pressure'),
    visibility: document.getElementById('visibility'),
    sunrise: document.getElementById('sunrise'),
    sunset: document.getElementById('sunset'),

    // Recent
    recentList: document.getElementById('recentList'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),

    // Background
    bgParticles: document.getElementById('bgParticles'),
};

// ============ STATE ============
let lastSearchedCity = '';

// ============ INITIALIZATION ============
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    loadRecentSearches();
    setupEventListeners();

    // If there's a last searched city, auto-fetch it
    const recent = getRecentCities();
    if (recent.length > 0) {
        DOM.cityInput.value = recent[0];
        fetchWeather(recent[0]);
    }
});

// ============ EVENT LISTENERS (Event Handling) ============
function setupEventListeners() {
    // Form submission — click search button or press Enter
    DOM.searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleSearch();
    });

    // Retry button
    DOM.retryBtn.addEventListener('click', () => {
        if (lastSearchedCity) {
            fetchWeather(lastSearchedCity);
        }
    });

    // Clear search history
    DOM.clearHistoryBtn.addEventListener('click', () => {
        clearRecentCities();
        renderRecentSearches([]);
    });

    // Clear validation message on typing
    DOM.cityInput.addEventListener('input', () => {
        clearValidation();
    });
}

// ============ SEARCH HANDLER ============
function handleSearch() {
    const city = DOM.cityInput.value.trim();

    // --- Form Validation ---
    if (!validateCityInput(city)) {
        return;
    }

    fetchWeather(city);
}

// ============ FORM VALIDATION ============
function validateCityInput(city) {
    // Check empty input
    if (city === '') {
        showValidation('Please enter a city name.');
        DOM.cityInput.focus();
        return false;
    }

    // Check minimum length
    if (city.length < 2) {
        showValidation('City name must be at least 2 characters.');
        DOM.cityInput.focus();
        return false;
    }

    // Check valid characters (letters, spaces, hyphens, periods, accented chars)
    const validPattern = /^[a-zA-ZÀ-ÿ\s\-'.]+$/;
    if (!validPattern.test(city)) {
        showValidation('City name should only contain letters, spaces, or hyphens.');
        DOM.cityInput.focus();
        return false;
    }

    clearValidation();
    return true;
}

function showValidation(message) {
    DOM.validationMsg.textContent = message;
    DOM.validationMsg.classList.add('shake');
    setTimeout(() => DOM.validationMsg.classList.remove('shake'), 500);
}

function clearValidation() {
    DOM.validationMsg.textContent = '';
}

// ============ FETCH API WITH ASYNC/AWAIT ============
async function fetchWeather(city) {
    lastSearchedCity = city;

    // Show loading state
    showSection('loading');
    clearValidation();

    try {
        // Step 1: Geocode city name → coordinates using Open-Meteo Geocoding API
        const geoUrl = `${CONFIG.GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error(`Geocoding service error (${geoResponse.status}). Please try again later.`);
        }

        const geoData = await geoResponse.json();

        // Check if city was found
        if (!geoData.results || geoData.results.length === 0) {
            throw new Error(`City "${city}" not found. Please check the spelling and try again.`);
        }

        const location = geoData.results[0];
        const { latitude, longitude, name: cityName, country_code, country, admin1 } = location;

        // Step 2: Fetch weather data using coordinates
        const weatherUrl = `${CONFIG.WEATHER_URL}?latitude=${latitude}&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure` +
            `&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset` +
            `&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error(`Weather service error (${weatherResponse.status}). Please try again later.`);
        }

        const weatherData = await weatherResponse.json();

        // Combine location + weather data into a unified object
        const combinedData = {
            cityName,
            countryCode: country_code ? country_code.toUpperCase() : '',
            country: country || '',
            region: admin1 || '',
            timezone: weatherData.timezone || '',
            current: weatherData.current,
            daily: weatherData.daily,
        };

        // Update the UI with weather data (DOM Manipulation)
        displayWeather(combinedData);

        // Save to localStorage
        saveToRecentCities(cityName);

        // Show weather display
        showSection('weather');

    } catch (error) {
        // Handle network errors & API errors
        if (error instanceof TypeError && error.message.includes('fetch')) {
            showError('Network error. Please check your internet connection.');
        } else {
            showError(error.message);
        }
        showSection('error');
    }
}

// ============ DOM MANIPULATION — Display Weather ============
function displayWeather(data) {
    const { cityName, countryCode, current, daily } = data;

    // Decode WMO weather code
    const weatherCode = current.weather_code;
    const weatherInfo = WMO_CODES[weatherCode] || { desc: 'Unknown', icon: '🌡️', theme: 'clear' };

    // --- City & Date ---
    DOM.cityName.textContent = cityName;
    DOM.countryCode.textContent = countryCode;
    DOM.weatherDate.textContent = formatCurrentDate();
    DOM.weatherDesc.textContent = weatherInfo.desc;

    // --- Weather Icon (emoji-based, rendered in the img wrapper) ---
    DOM.weatherIcon.style.display = 'none'; // Hide the <img>
    const iconWrapper = DOM.weatherIcon.parentElement;
    // Remove any previously created emoji span
    const existingEmoji = iconWrapper.querySelector('.weather-emoji');
    if (existingEmoji) existingEmoji.remove();
    // Create a span for the emoji icon
    const emojiSpan = document.createElement('span');
    emojiSpan.className = 'weather-emoji';
    emojiSpan.textContent = weatherInfo.icon;
    emojiSpan.style.fontSize = '4rem';
    emojiSpan.style.lineHeight = '1';
    emojiSpan.setAttribute('role', 'img');
    emojiSpan.setAttribute('aria-label', weatherInfo.desc);
    iconWrapper.appendChild(emojiSpan);

    // --- Temperature ---
    DOM.temperature.textContent = `${Math.round(current.temperature_2m)}°C`;
    DOM.feelsLike.textContent = `${Math.round(current.apparent_temperature)}°C`;
    DOM.tempHigh.textContent = `${Math.round(daily.temperature_2m_max[0])}°`;
    DOM.tempLow.textContent = `${Math.round(daily.temperature_2m_min[0])}°`;

    // --- Detail Cards ---
    const humidityVal = current.relative_humidity_2m;
    DOM.humidity.textContent = `${humidityVal}%`;
    // Animate humidity bar
    DOM.humidityBar.style.width = '0%';
    setTimeout(() => {
        DOM.humidityBar.style.width = `${humidityVal}%`;
    }, 300);

    DOM.windSpeed.textContent = `${current.wind_speed_10m} km/h`;
    DOM.pressure.textContent = `${Math.round(current.surface_pressure)} hPa`;

    // Visibility — Open-Meteo doesn't provide visibility in the current endpoint by default
    // We'll show a message or estimate
    DOM.visibility.textContent = getVisibilityFromWeatherCode(weatherCode);

    DOM.sunrise.textContent = formatTimeFromISO(daily.sunrise[0]);
    DOM.sunset.textContent = formatTimeFromISO(daily.sunset[0]);

    // --- Dynamic Background Theme ---
    applyWeatherTheme(weatherInfo.theme);
}

// Estimate visibility text from weather code
function getVisibilityFromWeatherCode(code) {
    if (code === 45 || code === 48) return '< 1 km';
    if (code >= 51 && code <= 67) return '2–5 km';
    if (code >= 71 && code <= 77) return '1–3 km';
    if (code >= 95) return '1–5 km';
    return '10+ km';
}

// ============ DYNAMIC THEME (DOM Manipulation) ============
function applyWeatherTheme(themeKey) {
    const body = document.body;

    // Remove existing theme classes
    body.className = '';

    // Map theme key to CSS class
    const themeMap = {
        clear: 'theme-clear',
        clouds: 'theme-clouds',
        rain: 'theme-rain',
        snow: 'theme-snow',
        thunderstorm: 'theme-thunderstorm',
        mist: 'theme-mist',
    };

    const themeClass = themeMap[themeKey] || 'theme-clear';
    body.classList.add(themeClass);

    // Update particle colors based on theme
    updateParticleColors(themeClass);
}

// ============ localStorage — Recent Searches ============
function getRecentCities() {
    try {
        const stored = localStorage.getItem(CONFIG.STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    } catch {
        return [];
    }
}

function saveToRecentCities(cityName) {
    let cities = getRecentCities();

    // Remove if already exists (move to front)
    cities = cities.filter((c) => c.toLowerCase() !== cityName.toLowerCase());

    // Add to the beginning
    cities.unshift(cityName);

    // Keep only the max number of recent cities
    if (cities.length > CONFIG.MAX_RECENT) {
        cities = cities.slice(0, CONFIG.MAX_RECENT);
    }

    // Save to localStorage
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(cities));

    // Re-render the recent searches UI
    renderRecentSearches(cities);
}

function clearRecentCities() {
    localStorage.removeItem(CONFIG.STORAGE_KEY);
}

function loadRecentSearches() {
    const cities = getRecentCities();
    renderRecentSearches(cities);
}

// ============ DOM Manipulation — Render Recent Searches ============
function renderRecentSearches(cities) {
    // Clear existing chips
    DOM.recentList.innerHTML = '';

    if (cities.length === 0) {
        DOM.recentSection.classList.add('hidden');
        return;
    }

    DOM.recentSection.classList.remove('hidden');

    // Create chip elements dynamically (DOM Manipulation)
    cities.forEach((city) => {
        const chip = document.createElement('button');
        chip.className = 'recent-chip';
        chip.textContent = city;
        chip.setAttribute('aria-label', `Search weather for ${city}`);

        // Event handling — click on recent chip to search again
        chip.addEventListener('click', () => {
            DOM.cityInput.value = city;
            fetchWeather(city);
        });

        DOM.recentList.appendChild(chip);
    });
}

// ============ UI STATE MANAGEMENT ============
function showSection(section) {
    // Hide all dynamic sections
    DOM.loadingState.classList.add('hidden');
    DOM.errorState.classList.add('hidden');
    DOM.weatherDisplay.classList.add('hidden');

    // Show the requested section
    switch (section) {
        case 'loading':
            DOM.loadingState.classList.remove('hidden');
            break;
        case 'error':
            DOM.errorState.classList.remove('hidden');
            break;
        case 'weather':
            DOM.weatherDisplay.classList.remove('hidden');
            break;
    }
}

function showError(message) {
    DOM.errorMsg.textContent = message;
}

// ============ UTILITY FUNCTIONS ============
function formatCurrentDate() {
    const now = new Date();
    const options = {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
    };
    return now.toLocaleDateString('en-US', options);
}

function formatTimeFromISO(isoString) {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    const options = {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    };
    return date.toLocaleTimeString('en-US', options);
}

// ============ ANIMATED BACKGROUND PARTICLES ============
function createParticles() {
    const container = DOM.bgParticles;
    const count = 20;

    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';

        const size = Math.random() * 6 + 2;
        const left = Math.random() * 100;
        const duration = Math.random() * 15 + 10;
        const delay = Math.random() * 15;

        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${left}%;
            animation-duration: ${duration}s;
            animation-delay: -${delay}s;
        `;

        container.appendChild(particle);
    }
}

function updateParticleColors(theme) {
    const colorMap = {
        'theme-clear': 'rgba(245, 158, 66, 0.15)',
        'theme-clouds': 'rgba(167, 139, 250, 0.12)',
        'theme-rain': 'rgba(108, 140, 255, 0.15)',
        'theme-snow': 'rgba(224, 231, 255, 0.2)',
        'theme-thunderstorm': 'rgba(192, 132, 252, 0.15)',
        'theme-mist': 'rgba(148, 163, 184, 0.1)',
    };

    const color = colorMap[theme] || colorMap['theme-clear'];
    const particles = document.querySelectorAll('.particle');
    particles.forEach((p) => {
        p.style.background = color;
    });
}
