# Weather App

A simple and responsive **Weather App** built with **HTML, CSS, and Vanilla JavaScript**.  
Search for any city and get current weather data using the **OpenWeatherMap Current Weather API**.

## Features
- Search weather by city name
- Metric units (°C) — `units=metric`
- English weather descriptions — `lang=en`
- Displays current weather details (e.g., temperature, description, humidity, wind — depends on UI)

## Tech Stack
- HTML5
- CSS3
- JavaScript (Vanilla, Fetch API)
- OpenWeatherMap API (Current Weather)

## Live Demo
GitHub Pages:  
`https://sashagutman.github.io/weather-app/`

## API Endpoint Used
```js
https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(q)}&units=metric&lang=en&appid=${KEY}
