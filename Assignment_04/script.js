// ===== Put your REST Countries API key here =====
// (free key from https://restcountries.com/sign-up)
var apiKey = "rc_live_136137fe5f7a4bf09242cbe815c21467";


// ===== 1. Search a country (REST Countries API v5) =====
function connect() {
    var searchTerm = document.getElementById("searchBox").value;
    var message = document.getElementById("message");

    if (searchTerm == "") {
        message.textContent = "Please type a country name first.";
        return;
    }

    message.textContent = "Searching...";

    var url = `https://api.restcountries.com/countries/v5?q=${searchTerm}&limit=10`;

    fetch(url, {
            headers: { "Authorization": "Bearer " + apiKey }
        })
        .then(res => res.json())
        .then(data => display(data))
        .catch(error => {
            message.textContent = "Could not connect to the Countries API. " +
                "Check your API key, and open the site with Live Server or Netlify (not by double-clicking the file).";
        });
}

// ===== 2. Show country cards =====
function display(data) {
    var oldContent = document.getElementById("displayArea");
    var message = document.getElementById("message");
    oldContent.textContent = "";

    // API sent an error (wrong key, limit reached, etc.)
    if (data.errors != undefined) {
        message.textContent = "API error: " + data.errors[0].message;
        return;
    }

    var countries = data.data.objects;

    // country not found
    if (countries.length == 0) {
        message.textContent = "Country not found. Please check the spelling.";
        return;
    }

    message.textContent = countries.length + " result(s) found";

    for (var i = 1; i <= countries.length; i++) {
        var country = countries[i - 1];

        // capital + its location (some countries have no capital)
        var capital = "N/A";
        var lat = country.coordinates.lat;
        var lon = country.coordinates.lng;
        if (country.capitals != undefined && country.capitals.length > 0) {
            capital = country.capitals[0].name;
            lat = country.capitals[0].coordinates.lat;
            lon = country.capitals[0].coordinates.lng;
        }

        // currency (name + symbol)
        var currency = "N/A";
        if (country.currencies != undefined && country.currencies.length > 0) {
            currency = "";
            for (var c = 0; c < country.currencies.length; c++) {
                currency = currency + country.currencies[c].name +
                    " (" + country.currencies[c].symbol + ") ";
            }
        }

        // languages
        var languages = "N/A";
        if (country.languages != undefined && country.languages.length > 0) {
            languages = "";
            for (var l = 0; l < country.languages.length; l++) {
                languages = languages + country.languages[l].name + ", ";
            }
            languages = languages.slice(0, -2);
        }

        // names like "N'Djamena" have an apostrophe, so escape it for the button
        var safeCapital = capital.replace(/'/g, "\\'");

        var newDiv = document.createElement("div");
        newDiv.classList.add("innerStyle");
        newDiv.innerHTML = `
            <img src="${country.flag.url_png}" alt="Flag of ${country.names.common}">
            <div class="card-body">
                <h2>${country.names.common}</h2>
                <p class="official">${country.names.official}</p>

                <div class="info"><span>Capital</span> <b>${capital}</b></div>
                <div class="info"><span>Currency</span> <b>${currency}</b></div>
                <div class="info"><span>Population</span> <b>${country.population.toLocaleString()}</b></div>
                <div class="info"><span>Region</span> <b>${country.region}</b></div>
                <div class="info"><span>Languages</span> <b>${languages}</b></div>
                <div class="info"><span>Area</span> <b>${country.area.kilometers.toLocaleString()} km²</b></div>

                <button class="details-btn" id="btn${i}"
                        onclick="showWeather(${lat}, ${lon}, ${i}, '${safeCapital}')">
                    More Details (Weather)
                </button>

                <div class="weather-box" id="weather${i}"></div>
            </div>
        `;
        oldContent.appendChild(newDiv);
    }
}

// ===== 3. Show weather under the card (Open-Meteo API) =====
function showWeather(lat, lon, number, capital) {
    var box = document.getElementById("weather" + number);
    var button = document.getElementById("btn" + number);

    // if already open, close it
    if (box.style.display == "block") {
        box.style.display = "none";
        button.textContent = "More Details (Weather)";
        return;
    }

    box.style.display = "block";
    button.textContent = "Hide Details";
    box.innerHTML = "Loading weather...";

    var url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code` +
        `&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;

    fetch(url)
        .then(res => res.json())
        .then(data => displayWeather(data, box, capital))
        .catch(error => {
            box.innerHTML = "Weather data not available right now.";
        });
}

function displayWeather(data, box, capital) {
    var now = data.current;
    var today = data.daily;
    var weather = weatherType(now.weather_code);

    box.innerHTML = `
        <h3>Weather in ${capital}</h3>
        <div class="weather-main">
            <div class="weather-icon">${weather[1]}</div>
            <div>
                <div class="temp">${now.temperature_2m}°C</div>
                <div class="weather-type">${weather[0]}</div>
            </div>
        </div>
        <div class="weather-grid">
            <div class="weather-item">Feels Like <b>${now.apparent_temperature}°C</b></div>
            <div class="weather-item">Humidity <b>${now.relative_humidity_2m}%</b></div>
            <div class="weather-item">Wind Speed <b>${now.wind_speed_10m} km/h</b></div>
            <div class="weather-item">Max / Min <b>${today.temperature_2m_max[0]}° / ${today.temperature_2m_min[0]}°</b></div>
            <div class="weather-item">Sunrise <b>${today.sunrise[0].slice(11)}</b></div>
            <div class="weather-item">Sunset <b>${today.sunset[0].slice(11)}</b></div>
        </div>
    `;
}

// ===== 4. Weather code to text + emoji =====
function weatherType(code) {
    if (code == 0) return ["Clear Sky", "☀️"];
    if (code <= 2) return ["Partly Cloudy", "⛅"];
    if (code == 3) return ["Overcast", "☁️"];
    if (code <= 48) return ["Foggy", "🌫️"];
    if (code <= 57) return ["Drizzle", "🌦️"];
    if (code <= 67) return ["Rain", "🌧️"];
    if (code <= 77) return ["Snow", "❄️"];
    if (code <= 82) return ["Rain Showers", "🌧️"];
    if (code <= 86) return ["Snow Showers", "🌨️"];
    return ["Thunderstorm", "⛈️"];
}
