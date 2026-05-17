# 🌤️ Weather App

A modern, responsive weather application built with **HTML**, **CSS**, and **JavaScript**. Search for any city worldwide and get real-time weather information with a beautiful dark glassmorphism UI.

![Weather App](https://img.shields.io/badge/Status-Live-brightgreen) ![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔍 **City Search** | Search weather by city name using a clean search form |
| 🌡️ **Current Weather** | Temperature, feels-like, high/low, humidity, wind, pressure |
| 🕐 **Sunrise & Sunset** | Local sunrise and sunset times |
| 💾 **Recent Searches** | Saves last 6 searched cities in `localStorage` |
| 🎨 **Dynamic Themes** | Background changes based on weather condition (clear, rain, snow, etc.) |
| ⏳ **Loading State** | Animated loading spinner with "Fetching weather data..." message |
| ❌ **Error Handling** | Friendly error messages for invalid cities or network failures |
| ✅ **Form Validation** | Validates empty input, minimum length, and character format |
| 📱 **Responsive Design** | Works perfectly on mobile, tablet, and desktop |
| ✨ **Animated Particles** | Floating background particles that change color with the weather |

---

## 🛠️ Technologies Used

- **HTML5** — Semantic structure with accessibility attributes
- **CSS3** — Dark glassmorphism design, CSS variables, animations, responsive grid
- **Vanilla JavaScript** — ES6+ with async/await, DOM manipulation, event handling
- **Open-Meteo API** — Free weather API (no API key required!)

---

## 📋 Concepts Demonstrated

This project demonstrates the following **Frontend Engineering** concepts:

### 1. DOM Manipulation
- Dynamically creating and updating weather cards, detail grids, and recent search chips
- Changing background themes based on weather conditions
- Creating animated particles via JavaScript

### 2. Event Handling
- Form `submit` event (works with both button click and Enter key)
- Click events on recent search chips, retry button, and clear history button
- Input event to clear validation messages while typing

### 3. Form Validation
- Empty input check
- Minimum length validation (2+ characters)
- Character pattern validation (letters, spaces, hyphens only)
- Animated shake effect on validation errors

### 4. Fetch API with async/await
- Two-step API call: Geocoding (city → coordinates) → Weather (coordinates → data)
- Proper `try/catch` error handling
- HTTP status code handling (404, network errors, etc.)
- Loading, success, and error states

### 5. localStorage
- Save up to 6 recent city searches
- Auto-load last searched city on page refresh
- Clear all history with one click
- Deduplication (searching same city moves it to front)

---

## 🚀 How to Run

1. **Clone or download** this project:
   ```bash
   git clone <repository-url>
   cd "FEE PROJECT"
   ```

2. **Open directly** in browser:
   - Simply double-click `index.html` to open in your browser
   
   OR use a local server:
   ```bash
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080`

3. **No API key needed!** — The app uses [Open-Meteo](https://open-meteo.com/), which is completely free and requires no registration.

---

## 📁 Project Structure

```
FEE PROJECT/
├── index.html          # Main HTML file with semantic structure
├── css/
│   └── style.css       # Complete styling with dark theme & animations
├── js/
│   └── app.js          # Application logic (API, DOM, events, localStorage)
└── README.md           # Project documentation
```

---

## 🌐 API Reference

### Open-Meteo Geocoding API
- **URL**: `https://geocoding-api.open-meteo.com/v1/search`
- **Purpose**: Convert city name → latitude/longitude
- **Docs**: [open-meteo.com/en/docs/geocoding-api](https://open-meteo.com/en/docs/geocoding-api)

### Open-Meteo Weather API
- **URL**: `https://api.open-meteo.com/v1/forecast`
- **Purpose**: Get current weather data using coordinates
- **Docs**: [open-meteo.com/en/docs](https://open-meteo.com/en/docs)

---

## 📝 License

This project is for educational purposes. Weather data provided by [Open-Meteo](https://open-meteo.com/).
