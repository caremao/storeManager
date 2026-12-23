import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// En dev, Vite reenvía /api al backend de Spring Boot: mismo origen, así la cookie de sesión funciona.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiUrl = env.VITE_API_URL || 'http://localhost:8080'

  return {
    // Relativo a <base>: la misma compilación sirve en la raíz y bajo una ruta.
    base: './',
    plugins: [react(), tailwindcss()],
    server: {
      port: parseInt(env.VITE_PORT || '5173', 10),
      host: true,
      proxy: {
        '/api': { target: apiUrl, changeOrigin: true },
      },
    },
  }
})
