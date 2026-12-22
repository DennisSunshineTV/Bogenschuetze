import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { kontoMiddleware } from './server/konten.js'

/** Konten (/api/...) laufen in npm run dev und npm run preview gleich mit. */
const konten = {
  name: 'konten',
  configureServer: (server) => void server.middlewares.use(kontoMiddleware),
  configurePreviewServer: (server) => void server.middlewares.use(kontoMiddleware),
}

export default defineConfig({
  plugins: [react(), konten],
  // Three.js allein ist größer als die Standard-Warngrenze von 500 kB.
  build: { chunkSizeWarningLimit: 1000 },
  // Die Kontodatei ändert sich bei jedem Login; das ist kein Grund, die Seite neu zu laden.
  server: { watch: { ignored: ['**/server/daten/**'] } },
})
