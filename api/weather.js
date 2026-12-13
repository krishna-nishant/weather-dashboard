// Vercel serverless function that proxies OpenWeatherMap so the API key stays
// on the server instead of being bundled into the browser JavaScript.
//
// GET /api/weather?endpoint=weather&q=Delhi
// GET /api/weather?endpoint=forecast&lat=28.6&lon=77.2

const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const ENDPOINTS = new Set(['weather', 'forecast']);
const PASSTHROUGH_PARAMS = ['q', 'lat', 'lon'];

export default async function handler(req, res) {
  // Prefer a server-only variable; fall back to the old name so existing
  // deployments keep working until the variable is renamed.
  const apiKey = process.env.OPENWEATHER_API_KEY || process.env.VITE_WEATHER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ message: 'Weather API key is not configured on the server.' });
  }

  const { endpoint } = req.query;
  if (!ENDPOINTS.has(endpoint)) {
    return res.status(400).json({ message: 'Unsupported endpoint.' });
  }

  const params = new URLSearchParams({ appid: apiKey, units: 'metric' });
  for (const name of PASSTHROUGH_PARAMS) {
    if (typeof req.query[name] === 'string') params.set(name, req.query[name]);
  }

  try {
    const upstream = await fetch(`${BASE_URL}/${endpoint}?${params}`);
    const body = await upstream.text();
    res.setHeader('Content-Type', 'application/json');
    if (upstream.ok) {
      res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=300');
    }
    return res.status(upstream.status).send(body);
  } catch {
    return res.status(502).json({ message: 'Could not reach the weather service.' });
  }
}
