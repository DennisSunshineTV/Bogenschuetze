// Einfache Strichzeichen für das Inventar, je 24 × 24. fuellung: Fläche, die in der Farbe des Gegenstands leuchtet.
const LINIEN = {
  bogen: 'M7 3 C18 6 18 18 7 21 M7 3 L7 21 M5 12 H20 M17 10 L20 12 L17 14',
  armbrust: 'M3 8 C6 12 18 12 21 8 M12 4 V21 M3 8 L12 13 L21 8 M10 18 H14',
  schwert: 'M20 4 L9 15 M20 4 L15 5 L7 13 M20 4 L19 9 L11 17 M6 12 L12 18 M8 16 L4 20',
  dolch: 'M18 4 L10 12 M18 4 L17 8 L12 13 M18 4 L14 5 L9 10 M8 10 L14 16 M10 14 L5 19',
  axt: 'M5 21 L16 5 M11 4 C14 1 20 3 21 9 C18 10 15 9 13 7',
  pfeil: 'M4 20 L18 6 M13 5 H19 V11 M4 16 V20 H8 M7 13 V17 H11',
  spitze: 'M12 3 L17 12 L12 10 L7 12 Z M12 10 V21 M9 18 H15',
  ruestung: 'M8 3 L4 6 V11 L7 12 V21 H17 V12 L20 11 V6 L16 3 C15 5 9 5 8 3 Z M7 15 H17',
  umhang: 'M9 3 H15 L19 20 C15 22 9 22 5 20 Z M9 3 C10 6 14 6 15 3 M12 6 V21',
  stiefel: 'M8 3 H13 V14 L20 16 V20 H6 L8 14 Z M8 8 H13',
  armschiene: 'M7 5 H17 L18 19 H6 Z M7 10 H17 M6.5 14 H17.5',
  ring: 'M6 14 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0 M9 6 L12 3 L15 6 L12 8 Z',
  feder: 'M5 21 L15 11 M19 3 C10 4 6 10 7 17 C13 17 19 12 19 3 Z M10 14 L13 15 M12 11 L15 12',
  trank: 'M10 3 H14 M10.5 3 V8 L6 15 C5 18 7 21 10 21 H14 C17 21 19 18 18 15 L13.5 8 V3',
  kraut: 'M12 21 V10 M12 14 C6 14 4 10 4 6 C9 6 12 9 12 14 M12 11 C12 6 15 3 20 3 C20 8 17 11 12 11',
  apfel: 'M12 7 C8 4 4 7 5 12 C6 18 9 21 12 19 C15 21 18 18 19 12 C20 7 16 4 12 7 Z M12 7 C12 5 13 3 15 2',
  brot: 'M4 14 C4 7 20 7 20 14 V18 H4 Z M8 10 L9 13 M12 9.5 L12.5 12.5 M16 10 L15 13',
  fisch: 'M3 12 C7 6 14 6 18 12 C14 18 7 18 3 12 Z M18 12 L22 8 V16 Z M7.5 11 h0.5',
  fleisch: 'M14 4 C19 4 21 9 18 13 L11 20 C9 22 6 21 5 19 C3 17 3 14 5 12 L10 7 C11 5 12 4 14 4 Z M5 19 L2 22',
  falle: 'M3 17 H21 M3 20 H21 M5 17 L7 10 L9 17 L11 10 L13 17 L15 10 L17 17 L19 10 L20 17',
  holz: 'M4 8 H16 M4 13 H16 M4 18 H16 M20 8 a2 2 0 1 1 -4 0 a2 2 0 1 1 4 0 M20 13 a2 2 0 1 1 -4 0 a2 2 0 1 1 4 0 M20 18 a2 2 0 1 1 -4 0 a2 2 0 1 1 4 0',
  stein: 'M5 16 L8 7 L15 5 L20 11 L17 19 L9 20 Z M8 7 L12 12 L17 19 M12 12 L20 11',
  fell: 'M6 4 L9 6 H15 L18 4 L19 9 L17 12 L19 20 L14 18 H10 L5 20 L7 12 L5 9 Z',
  seil: 'M5 11 a7 5 0 1 0 14 0 a7 5 0 1 0 -14 0 M8.5 11 a3.5 2.2 0 1 0 7 0 a3.5 2.2 0 1 0 -7 0 M18 14 L21 21',
  erz: 'M12 3 L19 8 L17 18 L7 18 L5 8 Z M5 8 H19 M12 3 L9 8 L12 18 L15 8 Z',
  wetzstein: 'M4 15 L15 4 L20 9 L9 20 Z M7 12 L12 17',
  schluessel: 'M4 15 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M11 12 L20 3 M17 6 L20 9 M15 8 L17 10',
  dokument: 'M6 3 H15 L19 7 V21 H6 Z M15 3 V7 H19 M9 11 H16 M9 14 H16 M9 17 H14',
  steckbrief: 'M6 3 H15 L19 7 V21 H6 Z M15 3 V7 H19 M9 11 H16 M9 14 H16 M9 17 H14',
  lilie: 'M12 21 V11 M12 11 C8 10 6 7 7 3 C9 5 11 6 12 11 C13 6 15 5 17 3 C18 7 16 10 12 11',
}

// Flächen, die eingefärbt werden: der Inhalt eines Tranks, das Glimmen des Erzes.
const FUELLUNG = {
  trank: 'M6.6 14 H17.4 L18 15.5 C18.4 18.6 16.4 20.4 14 20.4 H10 C7.6 20.4 5.6 18.6 6 15.5 Z',
  erz: 'M12 3 L9 8 L12 18 L15 8 Z',
  apfel: 'M12 7 C8 4 4 7 5 12 C6 18 9 21 12 19 C15 21 18 18 19 12 C20 7 16 4 12 7 Z',
}

/** Ein Zeichen aus LINIEN. farbe: Farbe der Füllung, falls das Zeichen eine hat. */
export default function Symbol({ art, farbe }) {
  return (
    <svg className="symbol" viewBox="0 0 24 24" aria-hidden="true">
      {FUELLUNG[art] && <path d={FUELLUNG[art]} style={{ fill: farbe ?? 'currentColor', opacity: farbe ? 0.85 : 0.25, stroke: 'none' }} />}
      <path d={LINIEN[art] ?? LINIEN.ring} />
    </svg>
  )
}
