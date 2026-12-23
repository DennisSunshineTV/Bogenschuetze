import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cinzel/500.css'
import '@fontsource/cinzel/700.css'
import '@fontsource/eb-garamond/400.css'
import './stile.css'
import App from './App.jsx'

// Rechtsklick öffnet nirgends das Menü des Browsers: weder auf dem Startbildschirm noch in Menüs oder im Spiel.
// Nur Eingabefelder behalten es (Kopieren, Einfügen, Rechtschreibung), etwa beim Einloggen oder im Admin-Menü.
window.addEventListener('contextmenu', (e) => {
  if (!e.target.closest?.('input, textarea, [contenteditable="true"]')) e.preventDefault()
}, { capture: true })

// Erst zeichnen, wenn die Schriften geladen sind. Sonst springt nach F5 alles kurz auf die breitere
// Ersatzschrift (Georgia) und wieder zurück. Nach spätestens 2,5 Sekunden geht es trotzdem los.
const SCHRIFTEN = ['400 1em "EB Garamond"', '500 1em Cinzel', '700 1em Cinzel']
const geladen = document.fonts ? Promise.all(SCHRIFTEN.map((s) => document.fonts.load(s, 'Bogenschütze ÄÖÜäöüß'))) : Promise.resolve()
const spaetestens = new Promise((fertig) => setTimeout(fertig, 2500))

Promise.race([geladen, spaetestens])
  .catch(() => {})
  .finally(() => {
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
