import axios from 'axios';

// OpenWeatherMap is called through the /api/weather proxy (api/weather.js on
// Vercel, a Vite dev-server proxy locally) so the API key is never shipped to
// the browser.
const PROXY_URL = '/api/weather';

const weatherService = {
    // Fetch current weather data for a specific city
    getCurrentWeather: async (city) => {
        try {
            const response = await axios.get(PROXY_URL, {
                params: { endpoint: 'weather', q: city }
            });
            return response.data;
        } catch (error) {
            // Handle network errors
            if (!error.response) {
                throw new Error('Network error. Please check your connection.');
            }

            // Handle specific API error codes with user-friendly messages
            if (error.response.status === 404) {
                throw new Error('City not found. Please try another location.');
            } else if (error.response.status === 401) {
                throw new Error('Weather service is not configured correctly. Please try again later.');
            }

            throw new Error('Failed to fetch weather data. Please try again.');
        }
    },

    // Fetch current weather data using geographic coordinates
    getCurrentWeatherByCoords: async (lat, lon) => {
        try {
            const response = await axios.get(PROXY_URL, {
                params: { endpoint: 'weather', lat, lon }
            });
            return response.data;
        } catch (error) {
            if (!error.response) {
                throw new Error('Network error. Please check your connection.');
            }

            throw new Error('Failed to fetch weather data for your location.');
        }
    },

    // Fetch 5-day forecast data for a specific city
    getForecast: async (city) => {
        try {
            const response = await axios.get(PROXY_URL, {
                params: { endpoint: 'forecast', q: city }
            });
            return response.data;
        } catch (error) {
            if (!error.response) {
                throw new Error('Network error. Please check your connection.');
            }

            throw new Error('Failed to fetch forecast data.');
        }
    },

    // Fetch 5-day forecast data using geographic coordinates
    getForecastByCoords: async (lat, lon) => {
        try {
            const response = await axios.get(PROXY_URL, {
                params: { endpoint: 'forecast', lat, lon }
            });
            return response.data;
        } catch (error) {
            if (!error.response) {
                throw new Error('Network error. Please check your connection.');
            }

            throw new Error('Failed to fetch forecast data for your location.');
        }
    },

    // Convenience method to fetch both current weather and forecast in one call
    getWeatherAndForecast: async (city) => {
        const weatherData = await weatherService.getCurrentWeather(city);
        const forecastData = await weatherService.getForecast(city);
        return { weatherData, forecastData };
    },

    // Convenience method to fetch both current weather and forecast by coordinates
    getWeatherByCoords: async (lat, lon) => {
        const weatherData = await weatherService.getCurrentWeatherByCoords(lat, lon);
        const forecastData = await weatherService.getForecastByCoords(lat, lon);
        return { weatherData, forecastData };
    }
};

export default weatherService; 