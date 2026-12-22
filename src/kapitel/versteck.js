// Lorians geheimes Versteck: eine alte Jagdhütte auf einer Lichtung tief im Wald. Kein Kapitel, sondern ein Gebiet,
// in das Lorian jederzeit reisen kann. Norden ist -z, Maße in Metern. Die Hütte steht bei (0, 0), die Tür zeigt nach Süden.

export const KAPITEL = {
  nummer: 0,
  versteck: true,
  titel: 'Lorians Versteck',
  einleitung:
    'Tief im Wald, fernab aller Wege, steht eine alte Jagdhütte, die nur Lorian kennt. Hier ist er sicher. Hier rastet er, pflegt seine Waffen und plant den nächsten Schritt.',
  ende: '',
}

export const START = { x: 0, z: 34, blick: 0 }

export const ORTE = [
  { id: 'lichtung', name: 'Lorians Versteck', x: 0, z: 4, r: 24, gross: true },
  { id: 'schiessstand', name: 'Schießstand', x: -27, z: 16, r: 9 },
  { id: 'quelle', name: 'Alte Quelle', x: 34, z: -30, r: 7, geheim: true },
]

export const WEGE = [
  [[0, 84], [3, 56], [-1, 34], [0, 18], [0, 8]],
  [[0, 16], [-12, 17], [-22, 16]],
  [[6, 12], [16, 0], [22, -14], [32, -27]],
]

export const AUFGABEN = []

/** Stationen in der Hütte (station) und davor. Was sie öffnen, steht in Spiel.#station. */
export const PUNKTE = [
  { id: 'st-bett', station: 'bett', x: 4.6, z: -2.6, radius: 1.9, aktion: 'Schlafen und speichern' },
  { id: 'st-traenke', station: 'traenke', x: -4.6, z: -3.1, radius: 1.8, aktion: 'Tränke brauen' },
  { id: 'st-mission', station: 'mission', x: -0.9, z: -3.3, radius: 1.7, aktion: 'Missionen vorbereiten' },
  { id: 'st-karten', station: 'karten', x: 0, z: 0.6, radius: 2.3, aktion: 'Karten studieren' },
  { id: 'st-waffen', station: 'waffen', x: 5.9, z: 0.4, radius: 1.8, aktion: 'Ausrüstung wechseln' },
  { id: 'st-werkbank', station: 'pfeile', x: 5, z: 3.1, radius: 1.8, aktion: 'Pfeile herstellen' },
  { id: 'st-lager', station: 'lager', x: -5, z: 3.1, radius: 1.8, aktion: 'Gegenstände lagern' },
  { id: 'st-schmiede', station: 'schmiede', x: 5.4, z: 9.2, radius: 1.9, aktion: 'Waffen verbessern' },
  { id: 'st-ausbau', station: 'ausbau', x: -3.4, z: 7.9, radius: 1.8, aktion: 'Versteck ausbauen' },
  { id: 'werk1', x: 0, z: 15, werkbank: true },
  // Fundsachen rund um die Lichtung
  { id: 'f-quelle', versteckt: true, x: 36.5, z: -32, aktion: 'Truhe öffnen', truhe: true, blick: -0.6, gibt: { pfeile: 10, kraeuter: 2, muenzen: 15 } },
  { id: 'k1', x: -18, z: 34, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  { id: 'k2', x: 24, z: 22, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  { id: 'k3', x: -30, z: -20, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
  { id: 'k4', x: 30, z: -24, aktion: 'Heilkraut pflücken', sammel: 'kraut', gibt: { kraeuter: 1 } },
]

export const SOLDATEN = []

export const TIERE = [
  { id: 't1', art: 'hirsch', x: -40, z: 40 },
  { id: 't2', art: 'hirsch', x: 44, z: 30 },
  { id: 't3', art: 'hirsch', x: -46, z: -30 },
  { id: 't4', art: 'hirsch', x: 40, z: -46 },
]

export const ZIELSCHEIBEN = [
  { x: -33, z: 10, y: 1.35 },
  { x: -36, z: 15, y: 1.35 },
  { x: -34, z: 21, y: 1.6 },
  { x: -42, z: 17, y: 2.2 },
]
