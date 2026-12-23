import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { kontoMiddleware } from './server/konten.js'
import { ENDUNGEN, MUENZEN_MAX, NAME_MAX, NAME_MIN, PASSWORT_MIN, STAND_HAUPT, SYSADMIN } from './src/konto/regeln.js'

/** Konten (/api/...) laufen in npm run dev und npm run preview gleich mit. */
const konten = {
  name: 'konten',
  configureServer: (server) => void server.middlewares.use(kontoMiddleware),
  configurePreviewServer: (server) => void server.middlewares.use(kontoMiddleware),
  // Für den Webspace (public/api/index.php): dieselben Regeln wie im Browser, an einer Stelle gepflegt.
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'api/regeln.json', source: JSON.stringify({ ENDUNGEN, NAME_MIN, NAME_MAX, PASSWORT_MIN, SYSADMIN, MUENZEN_MAX, STAND_HAUPT }) })
  },
}

export default defineConfig({
  plugins: [react(), konten],
  // Three.js allein ist größer als die Standard-Warngrenze von 500 kB.
  build: { chunkSizeWarningLimit: 1000 },
  // Die Kontodatei ändert sich bei jedem Login; das ist kein Grund, die Seite neu zu laden.
  server: { watch: { ignored: ['**/server/daten/**'] } },
})
