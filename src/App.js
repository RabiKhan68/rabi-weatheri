import React, { useState, useEffect } from "react";
import "./App.css";
import {
  WiDaySunny,
  WiCloud,
  WiRain,
  WiSnow,
  WiNightClear,
  WiDayHaze,
  WiSunrise,
  WiSunset,
} from "react-icons/wi";

// Helper: Convert C to F
const toFahrenheit = (celsius) => Math.round((celsius * 9) / 5 + 32);

function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [unit, setUnit] = useState("C"); // "C" or "F"
  const [favorites, setFavorites] = useState(
    JSON.parse(localStorage.getItem("favorites")) || []
  );

  // Auto-detect location on first load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        const { latitude, longitude } = pos.coords;
        const response = await fetch(`https://wttr.in/${latitude},${longitude}?format=j1`);
        const data = await response.json();
        setWeather(data);
        setCity(data.nearest_area[0].areaName[0].value);
      });
    }
  }, []);

  // Fetch weather by city
  const fetchWeather = async () => {
    if (!city) return;
    try {
      const response = await fetch(`https://wttr.in/${city}?format=j1`);
      const data = await response.json();
      setWeather(data);
    } catch (error) {
      console.error("Error fetching weather:", error);
      setWeather(null);
    }
  };

  // Pick the correct icon
  const getWeatherIcon = (condition) => {
    if (!condition) return <WiDaySunny size={40} />;
    condition = condition.toLowerCase();

    if (condition.includes("sunny") || condition.includes("clear"))
      return <WiDaySunny size={40} color="#FFD700" />; //sunny color
    if (condition.includes("cloud"))
      return <WiCloud size={40} color="#C0C0C0" />;  //gray color
    if (condition.includes("rain"))
      return <WiRain size={40} color="#1E90FF" />;  //blue rain color
    if (condition.includes("snow"))
      return <WiSnow size={40} color="#00BFFF" />;  //snowy color
    if (condition.includes("night"))
      return <WiNightClear size={40} color="#191970" />;  //night color
    if (condition.includes("haze"))
      return <WiDayHaze size={40} color="#808080" />;  //grey haze color
    return <WiDaySunny size={40} />;
  };

  // Background animation
  const getBackgroundClass = () => {
    if (!weather) return "default";
    const condition =
      weather.current_condition[0].weatherDesc[0].value.toLowerCase();

    if (condition.includes("sunny") || condition.includes("clear")) {
      return "sunny";
    } else if (condition.includes("rain")) {
      return "rainy";
    } else if (condition.includes("snow")) {
      return "snowy";
    } else if (condition.includes("cloud")) {
      return "cloudy";
    } else if (condition.includes("haze")) {
      return "haze";
    } else {
      return "default";
    }
  };

  // Toggle °C / °F
  const convertTemp = (c) => (unit === "C" ? c : toFahrenheit(c));

  // Save city to favorites
  const saveFavorite = () => {
    if (city && !favorites.includes(city)) {
      const updated = [...favorites, city];
      setFavorites(updated);
      localStorage.setItem("favorites", JSON.stringify(updated));
    }
  };

  // Update fetchWeather to accept an optional parameter
  const fetchWeathers = async (customCity) => {
    const query = customCity || city; // use param if provided, else state
    if (!query) return;
    try {
      const response = await fetch(`https://wttr.in/${query}?format=j1`);
      const data = await response.json();
      setWeather(data);
      setCity(query); // update the input field too
    } catch (error) {
      console.error("Error fetching weather:", error);
      setWeather(null);
    }
  };


  return (
    <div className={`app ${getBackgroundClass()}`}>
      {/* Title */}
      <h1 className="title">
        {weather
          ? getWeatherIcon(weather.current_condition[0].weatherDesc[0].value)
          : <WiDaySunny size={40} />}
        &nbsp; Weather App
      </h1>

      {/* Search Box */}
      <div className="search-box">
        <input
          type="text"
          placeholder="Enter city name..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") fetchWeather();
          }}
        />
        <button onClick={fetchWeather}>Search</button>
        <button onClick={saveFavorite}>Save</button>
      </div>

      {/* Favorite Cities */}
      {favorites.length > 0 && (
        <div className="favorites">
          <h3>Favorite Cities</h3>
          {favorites.map((fav, i) => (
            <button className="fav" key={i} onClick={() => fetchWeathers(fav)}>
              {fav}
            </button>
          ))}
        </div>
      )}

      {/* Weather Data */}
      {weather && (
        <div className="weather-container">
          {/* Toggle Unit */}
          <button className="toggle-unit" onClick={() => setUnit(unit === "C" ? "F" : "C")}>
            Switch to °{unit === "C" ? "F" : "C"}
          </button>

          {/* Current Weather */}
          <div className="current-weather">
            <h2>{city}</h2>
            <h1 className="temp">
              {convertTemp(weather.current_condition[0].temp_C)}°{unit}
            </h1>
            <div className="icon-condition">
              {getWeatherIcon(weather.current_condition[0].weatherDesc[0].value)}
              <p className="condition">
                {weather.current_condition[0].weatherDesc[0].value}
              </p>
            </div>
            <p className="feels">
              Feels like {convertTemp(weather.current_condition[0].FeelsLikeC)}° | High{" "}
              {convertTemp(weather.weather[0].maxtempC)}° / Low{" "}
              {convertTemp(weather.weather[0].mintempC)}°
            </p>
            {/* Sunrise / Sunset */}
            <p>
              <WiSunrise size={30} color="#FFA500" /> Sunrise: {weather.weather[0].astronomy[0].sunrise} | <WiSunset size={30} color="#FF4500" /> Sunset:{" "}
              {weather.weather[0].astronomy[0].sunset}
            </p>
          </div>

          {/* Hourly Forecast */}
          <div className="section">
            <h3>Hourly forecast</h3>
            <div className="hourly-list">
              {weather.weather[0].hourly.slice(0, 8).map((hour, i) => (
                <div className="hour-card" key={i}>
                  <p>{hour.time === "0" ? "00:00" : `${hour.time.slice(0, -2)}:00`}</p>
                  <div className="icon-condition">
                    {getWeatherIcon(hour.weatherDesc[0].value)}
                    <p>{convertTemp(hour.tempC)}°{unit}</p>
                  </div>
                  <p>{hour.weatherDesc[0].value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 3-Day Forecast */}
          <div className="section">
            <h3>3-day forecast</h3>
            {weather.weather.slice(0, 3).map((day, i) => (
              <div className="forecast-card" key={i}>
                <p><b>Day {i + 1}</b></p>
                <div className="icon-condition">
                  {getWeatherIcon(day.hourly[0].weatherDesc[0].value)}
                  <p>🌡 {convertTemp(day.avgtempC)}°{unit}</p>
                </div>
                <p>{day.hourly[0].weatherDesc[0].value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <br />
      <footer>
        <p>&copy; Made by Rabi Khan | Sein Weather App</p>
      </footer>
    </div>
  );
}

export default App;
