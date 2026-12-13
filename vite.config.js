import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Loaded without the VITE_ prefix filter so the key is only used by the dev
  // server and never exposed to client code.
  const env = loadEnv(mode, process.cwd(), '')
  const weatherApiKey = env.OPENWEATHER_API_KEY || env.VITE_WEATHER_API_KEY || ''

  return {
    plugins: [react()],
    server: {
      // Mirrors api/weather.js (the Vercel function) during `npm run dev`
      proxy: {
        '/api/weather': {
          target: 'https://api.openweathermap.org',
          changeOrigin: true,
          rewrite: (path) => {
            const url = new URL(path, 'http://localhost')
            const endpoint = url.searchParams.get('endpoint')
            url.searchParams.delete('endpoint')
            url.searchParams.set('appid', weatherApiKey)
            url.searchParams.set('units', 'metric')
            return `/data/2.5/${endpoint}?${url.searchParams}`
          },
        },
      },
    },
  }
})
