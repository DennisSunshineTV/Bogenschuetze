// Eigener Server für das fertige Spiel: liefert dist/ aus und beantwortet /api/... (Konten).
// Start: npm run build, dann npm start. Port über PORT, sonst 3000.

import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { kontoMiddleware } from './konten.js'

const WURZEL = fileURLToPath(new URL('../dist', import.meta.url))
const ARTEN = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary',
}

function datei(req, res) {
  const pfad = decodeURIComponent((req.url ?? '/').split('?')[0])
  let ziel = normalize(join(WURZEL, pfad))
  if (!ziel.startsWith(WURZEL + sep) && ziel !== WURZEL) {
    res.statusCode = 403
    return res.end()
  }
  if (!existsSync(ziel) || statSync(ziel).isDirectory()) ziel = join(WURZEL, 'index.html')
  res.setHeader('Content-Type', ARTEN[extname(ziel)] ?? 'application/octet-stream')
  createReadStream(ziel).pipe(res)
}

const port = Number(process.env.PORT) || 3000
createServer((req, res) => kontoMiddleware(req, res, () => datei(req, res))).listen(port, () => {
  console.log(`Bogenschütze läuft auf http://localhost:${port}`)
})
