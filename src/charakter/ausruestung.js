// Ausrüstung, die Lorian unterwegs bekommt oder kauft. Jede Wirkung ist ein Faktor:
// pfeil, hieb: Schaden. schutz: erlittener Schaden. spannen: Tempo beim Bogenspannen.
// schritte: wie weit man Lorian rennen hört. erkennen: wie schnell Wachen ihn erkennen.

// bauart: siehe BAUARTEN in bogen.js und KLINGEN in klingen.js. Bogen und Klinge sucht Lorian selbst aus. dazu: Vorrat, der beiliegt.
// holz, beschlag, griff: Farben.

export const AUSRUESTUNG = {
  jagddolch: { name: 'Jagddolch', text: 'Lorians alter Dolch', art: 'schwert', bauart: 'dolch' },
  soldatenschwert: { name: 'Soldatenschwert', text: 'Einfaches Einhandschwert der königlichen Truppen', art: 'schwert', bauart: 'einhand' },
  kurzschwert: { name: 'Kurzschwert', text: 'Handlich und schnell', art: 'schwert', bauart: 'kurz', hieb: 1.2, griff: 0x5a2a18 },
  streitaxt: { name: 'Streitaxt', text: 'Spaltet Schilde und Rüstungen', art: 'schwert', bauart: 'axt', hieb: 1.15 },
  langschwert: { name: 'Langschwert', text: 'Für zwei Hände und mehrere Gegner', art: 'schwert', bauart: 'lang', hieb: 1.15 },
  schattendolch: { name: 'Schattendolch', text: 'Schwarz geätzt: aus dem Dunkeln tödlich', art: 'schwert', bauart: 'dolch', hieb: 1.8, stahl: 0x3a3d46, griff: 0x2a1030 },
  kriegsaxt: { name: 'Kriegsaxt des Nordens', text: 'Schwerer Stahl: kein Schild hält ihr stand', art: 'schwert', bauart: 'axt', hieb: 1.9, stahl: 0x7f8890, griff: 0x6b1a14 },
  armbrust: { name: 'Leichte Armbrust', text: 'Schießt gespannt sofort und durchschlägt Rüstung, lädt aber langsam', art: 'bogen', bauart: 'armbrust', dazu: { bolzen: 10 } },
  jagdbogen: { name: 'Jagdbogen', text: 'Klein, leicht und schnell gespannt', art: 'bogen', bauart: 'jagd', holz: 0x7a5230, beschlag: 0x3a2618, griff: 0x4a3220 },
  langbogen: { name: 'Einfacher Langbogen', text: 'Weite Schüsse mit viel Kraft', art: 'bogen', bauart: 'lang', holz: 0x9a6f3c, beschlag: 0x2c2723, griff: 0x7a1f1a },
  eibenbogen: { name: 'Langbogen aus Eibe', text: 'Schießt weit und trifft hart', art: 'bogen', bauart: 'lang', pfeil: 1.25, holz: 0xc08a45, beschlag: 0x4d2f18, griff: 0x8a1c18 },
  kriegsbogen: { name: 'Kriegsbogen', text: 'Dickes Holz mit Eisenbändern: durchschlägt Rüstungen', art: 'bogen', bauart: 'krieg', pfeil: 1.35, holz: 0x4a2f1c, beschlag: 0x7c8288, griff: 0x3a1512 },
  kompositbogen: { name: 'Kompositbogen aus Horn', text: 'Trifft hart und ist schnell gespannt', art: 'bogen', bauart: 'komposit', pfeil: 1.4, spannen: 1.05, holz: 0x3b2a20, beschlag: 0xb9a57c, griff: 0x6b2a18 },
  bodkin: { name: 'Bodkin-Pfeilspitzen', text: 'Pfeile durchschlagen Rüstungen', durchschlag: 2.2 },
  gardeschwert: { name: 'Schwert der Burggarde', text: 'Langschwert mit weitem Schwung', art: 'schwert', bauart: 'lang', hieb: 1.4, beschlag: 0xb08a3c },
  stahlspitzen: { name: 'Stählerne Pfeilspitzen', text: 'Pfeile treffen härter', pfeil: 1.15 },
  breitschwert: { name: 'Breitschwert', text: 'Schweres Einhandschwert', art: 'schwert', bauart: 'einhand', hieb: 1.3 },
  schliff: { name: 'Geschärfte Klinge', text: 'Nahkampf trifft härter', zeichen: 'wetzstein', hieb: 1.25 },
  haertelder: { name: 'Gehärtete Lederrüstung', text: 'Schützt vor Treffern', art: 'ruestung', schutz: 0.85 },
  kettenhemd: { name: 'Kettenhemd', text: 'Schützt gut vor Treffern', art: 'ruestung', schutz: 0.75 },
  armschienen: { name: 'Armschienen', text: 'Der Bogen ist schneller gespannt', fach: 'kleidung', zeichen: 'armschiene', spannen: 1.25 },
  stiefel: { name: 'Weiche Stiefel', text: 'Rennen ist kaum zu hören', art: 'stiefel', schritte: 0.5 },
  mantel: { name: 'Grauer Reisemantel', text: 'Wachen erkennen dich langsamer', art: 'umhang', erkennen: 0.75 },
  schattenumhang: { name: 'Schattenumhang der Mönche', text: 'Wachen erkennen dich viel langsamer, deine Schritte sind leise', art: 'umhang', erkennen: 0.55, schritte: 0.7 },
  nachtbogen: { name: 'Bogen der Nachtwache', text: 'Kompositbogen der Kerkerwache: stark und schnell', art: 'bogen', bauart: 'komposit', pfeil: 1.6, spannen: 1.1, holz: 0x20242c, beschlag: 0x6d7f9a, griff: 0x1d2733 },
  rabenbogen: { name: 'Rabenbogen', text: 'Kriegsbogen aus schwarzem Horn, verbotene Handwerkskunst: durchschlägt fast alles', art: 'bogen', bauart: 'krieg', pfeil: 1.75, spannen: 1.25, holz: 0x16151a, beschlag: 0x55505e, griff: 0x2c1030 },
  valenklinge: { name: 'Valenfurter Klinge', text: 'Kurzschwert der Stadtmeister: schnell und scharf', art: 'schwert', bauart: 'kurz', hieb: 1.8, beschlag: 0x9a7a3a },
  koenigsbogen: { name: 'Bogen des Königs', text: 'Meisterbogen aus weißem Eibenholz mit Goldbeschlag: trifft, wohin du zielst', art: 'bogen', bauart: 'meister', pfeil: 1.8, spannen: 1.2, holz: 0xe0d2ae, beschlag: 0xc79a3c, griff: 0x7a1f1a },
  morgenrot: { name: 'Morgenrot', text: 'Meisterbogen des ersten Königs. Nichts in Avaron schießt genauer oder härter', art: 'bogen', bauart: 'meister', pfeil: 2.15, spannen: 1.3, holz: 0x8f3f22, beschlag: 0xe0b050, griff: 0x5a120e },
  wolfsklinge: { name: 'Wolfsklinge', text: 'Einhandschwert aus Sterneneisen: trifft vernichtend', art: 'schwert', bauart: 'einhand', hieb: 2.1, stahl: 0x8fa3c8 },
  drachenschuppe: { name: 'Drachenschuppenpanzer', text: 'Die Rüstung der alten Grenzwächter: schützt vor fast allem', art: 'ruestung', schutz: 0.65 },
  heerespfeile: { name: 'Pfeile der Lagerwerkstatt', text: 'Neue Spitzen aus Malrecs eigenem Eisen: Pfeile treffen härter', pfeil: 1.15, durchschlag: 1.5 },
  gardepanzer: { name: 'Brustpanzer der Leibwache', text: 'Schützt gut vor Treffern', art: 'ruestung', schutz: 0.8 },
  koenigsring: { name: 'Siegelring des Königs', text: 'Das Haus Avaron steht hinter dir: jeder Hieb sitzt', fach: 'kleidung', zeichen: 'ring', hieb: 1.15, schutz: 0.9 },
  sternspitzen: { name: 'Sternspitzen', text: 'Blau glimmende Pfeilspitzen aus Sterneneisen: härter und durchschlagend', pfeil: 1.2, durchschlag: 1.5 },
  nachtpanzer: { name: 'Nachtpanzer', text: 'Malrecs zweite Rüstung: leicht, lautlos und kaum zu durchdringen', art: 'ruestung', schutz: 0.65, schritte: 0.8 },
  grenzklinge: { name: 'Klinge der Grenzwacht', text: '„Wir halten“: Langschwert aus dem stärksten Stahl von Avaron', art: 'schwert', bauart: 'lang', hieb: 2.4, beschlag: 0xc79a3c },
  kraehenfeder: { name: 'Feder der Krähe', text: 'Das letzte Geschenk der Krähe: Pfeile, Klinge und Schritte gehorchen dir', fach: 'kleidung', zeichen: 'feder', pfeil: 1.15, hieb: 1.15, schritte: 0.8, erkennen: 0.85 },
  katzensohlen: { name: 'Katzensohlen', text: 'Selbst auf Dachziegeln hört dich niemand rennen', art: 'stiefel', schritte: 0.6 },
  // ---------- Selbst gefertigt am Lagerfeuer (HANDWERK in handwerk.js) ----------
  befiederung: { name: 'Feine Befiederung', text: 'Selbst gefertigt: Pfeile fliegen schneller und streuen weniger', tempo: 1.04, streuung: 0.9, zeichen: 'feder', selbst: true },
  sehne: { name: 'Gedrehte Bogensehne', text: 'Selbst gefertigt: der Bogen ist schneller gespannt', spannen: 1.08, fach: 'boegen', zeichen: 'seil', selbst: true },
  wetzstein: { name: 'Eigener Wetzstein', text: 'Selbst gefertigt: die Klinge bleibt scharf, Nahkampf trifft härter', hieb: 1.08, zeichen: 'wetzstein', selbst: true },
  lederpolster: { name: 'Lederpolster', text: 'Selbst gefertigt: unter der Rüstung getragen, fängt Schläge ab', schutz: 0.94, zeichen: 'fell', selbst: true },
  // ---------- Belohnungen aus Nebenquests ----------
  falkenbogen: { name: 'Falkenbogen', text: 'Verbesserter Jagdbogen eines Falkners: leicht, schnell und genau', art: 'bogen', bauart: 'jagd', pfeil: 1.2, spannen: 1.1, holz: 0x8c5a2c, beschlag: 0xb58a3c, griff: 0x2f4a2a },
  waldleder: { name: 'Lederrüstung der Waldläufer', text: 'Weiches Leder, das Hiebe abfängt', art: 'ruestung', schutz: 0.92 },
  jagdspitzen: { name: 'Gehärtete Jagdspitzen', text: 'Verbesserte Pfeile: sie treffen härter', pfeil: 1.08 },
  lehrbogen: { name: 'Bogen des Ausbilders', text: 'Hartwins alter Dienstbogen: jede Kerbe ein Schüler, der besser wurde', art: 'bogen', bauart: 'lang', pfeil: 1.14, holz: 0x6f4a2a, beschlag: 0x8a8f96, griff: 0x2c4f86 },
  flussbogen: { name: 'Meisterlicher Langbogen', text: 'Der Siegerpreis vom Fluss: schießt weit und hart', art: 'bogen', bauart: 'lang', pfeil: 1.38, holz: 0xb5834a, beschlag: 0x3f6f8a, griff: 0x24465c },
  flussklinge: { name: 'Klinge des Dorfschmieds', text: 'Aus Lorians eigenem Erz geschmiedet', art: 'schwert', bauart: 'einhand', hieb: 1.4, griff: 0x3a2a1c },
  klammbogen: { name: 'Kriegsbogen der Klamm', text: 'Schweres Holz mit Sternenerz: durchschlägt Rüstungen', art: 'bogen', bauart: 'krieg', pfeil: 1.5, holz: 0x3a2f2a, beschlag: 0x8fa0b8, griff: 0x4a1a14 },
  klammpanzer: { name: 'Verstärkte Schulterplatten', text: 'Stahl aus der Klamm über Lorians Rüstung', schutz: 0.92 },
  nebelbogen: { name: 'Nebelmoor-Bogen', text: 'Kompositbogen aus den Hornplatten der Moorbestie', art: 'bogen', bauart: 'komposit', pfeil: 1.6, spannen: 1.05, holz: 0x35463c, beschlag: 0x9fc0a8, griff: 0x1d2c26 },
  schliesserdolch: { name: 'Dolch des Schließers', text: 'Schmal wie ein Dietrich: aus dem Dunkeln tödlich', art: 'schwert', bauart: 'dolch', hieb: 1.95, stahl: 0x59626e, griff: 0x3a1414 },
  schattenweste: { name: 'Schattenweste', text: 'Wachen erkennen dich langsamer', erkennen: 0.9, schritte: 0.9 },
  meisterbogen: { name: 'Meisterbogen von Valenfurt', text: 'Der Preis des geheimen Wettbewerbs: ruhig und genau', art: 'bogen', bauart: 'meister', pfeil: 1.72, spannen: 1.15, holz: 0x6b3a1e, beschlag: 0xd0a850, griff: 0x1f3358 },
  koenigsruestung: { name: 'Königliche Halsberge', text: 'Aus der Rüstkammer der Könige: schützt den Hals und mehr', schutz: 0.9 },
  gardeklinge: { name: 'Klinge der königlichen Garde', text: 'Einhandschwert des Gardemeisters', art: 'schwert', bauart: 'einhand', hieb: 2.05, beschlag: 0xc79a3c, griff: 0x1f3358 },
  legendenpfeile: { name: 'Legendäre Pfeilschäfte', text: 'Federn vom weißen Falken: jeder Pfeil fliegt schneller und trifft härter', pfeil: 1.1, tempo: 1.05 },
  widerstandsweste: { name: 'Weste des Widerstands', text: 'Verbesserte Rüstung: mit Eisenplatten unterlegt', art: 'ruestung', schutz: 0.92 },
  avaronbogen: { name: 'Avaron, der erste Bogen', text: 'Legendärer Bogen aus der Zeit vor den Königen. Es gibt keinen zweiten', art: 'bogen', bauart: 'meister', pfeil: 2.35, spannen: 1.35, holz: 0xd8cfb8, beschlag: 0x7fb0e8, griff: 0x2a3a66 },
  avaronpanzer: { name: 'Mantel der Schatten', text: 'Legendäre Rüstung aus Malrecs eigener Schmiede', art: 'ruestung', schutz: 0.85, erkennen: 0.9 },
  brigantine: { name: 'Brigantine des Kerkermeisters', text: 'Schützt sehr gut vor Treffern', art: 'ruestung', schutz: 0.7 },
}

/** Plätze, auf denen immer nur ein Stück wirkt. Bogen und Klinge wählt Lorian eigens. */
export const PLAETZE = { ruestung: 'Rüstung', umhang: 'Umhang', stiefel: 'Stiefel' }

const staerke = (id) => {
  const a = AUSRUESTUNG[id]
  return ((a.pfeil ?? 1) * (a.hieb ?? 1) * (a.spannen ?? 1)) / ((a.erkennen ?? 1) * (a.schritte ?? 1) * (a.schutz ?? 1))
}

/** Was auf jedem Platz liegt: das gewählte Stück, sonst das stärkste. { ruestung, umhang, stiefel } */
export function angelegtAus(getragen, gewaehlt = {}) {
  const beste = {}
  for (const art of Object.keys(PLAETZE)) {
    const da = getragen.filter((id) => AUSRUESTUNG[id]?.art === art)
    beste[art] = da.includes(gewaehlt[art]) ? gewaehlt[art] : da.reduce((a, b) => (!a || staerke(b) > staerke(a) ? b : a), null)
  }
  return beste
}

/** Alle Wirkungen der getragenen Ausrüstung zusammen. Von Bogen, Klinge, Rüstung, Umhang und Stiefeln zählt nur das angelegte Stück. */
export function wirkung(getragen, bogen, klinge, gewaehlt = {}) {
  const w = { pfeil: 1, hieb: 1, schutz: 1, spannen: 1, schritte: 1, erkennen: 1, durchschlag: 1, tempo: 1, streuung: 1, schwanken: 1 }
  const beste = { bogen, schwert: klinge, ...angelegtAus(getragen, gewaehlt) }
  for (const id of new Set([...getragen, bogen, klinge])) {
    const { art } = AUSRUESTUNG[id]
    if (art && beste[art] !== id) continue
    for (const k of Object.keys(w)) w[k] *= AUSRUESTUNG[id][k] ?? 1
  }
  return w
}

/** Fach im Inventar, siehe FAECHER in handwerk.js. */
export function fachVon(id) {
  const a = AUSRUESTUNG[id]
  if (a.fach) return a.fach
  if (a.art === 'bogen') return 'boegen'
  if (a.art === 'schwert') return 'waffen'
  if (a.art === 'ruestung') return 'ruestungen'
  if (a.art) return 'kleidung'
  if (a.pfeil || a.durchschlag || a.tempo) return 'pfeile'
  if (a.hieb) return 'waffen'
  if (a.schutz) return 'ruestungen'
  return 'kleidung'
}

/** Zeichen im Inventar. */
export function zeichenVon(id) {
  const a = AUSRUESTUNG[id]
  if (a.zeichen) return a.zeichen
  if (a.art === 'bogen') return a.bauart === 'armbrust' ? 'armbrust' : 'bogen'
  if (a.art === 'schwert') return a.bauart === 'axt' ? 'axt' : a.bauart === 'dolch' ? 'dolch' : 'schwert'
  if (a.art) return a.art
  const fach = fachVon(id)
  return fach === 'pfeile' ? 'spitze' : fach === 'ruestungen' ? 'ruestung' : 'ring'
}

/**
 * Läden. waren: entweder stueck (aus AUSRUESTUNG), gibt (Vorrat) oder leben (heilt sofort).
 * ankauf: was der Laden nimmt, mit dem Preis für ein Stück. schmiede: verbessert Ausrüstung.
 * nimmt: Fächer, aus denen der Laden gebrauchte Ausrüstung zurückkauft (siehe rueckkauf).
 */
export const LAEDEN = {
  waffen: {
    schmiede: true,
    waren: [
      { id: 'eibenbogen', stueck: 'eibenbogen', preis: 55 },
      { id: 'kriegsbogen', stueck: 'kriegsbogen', preis: 85 },
      { id: 'armbrust', stueck: 'armbrust', preis: 65 },
      { id: 'kurzschwert', stueck: 'kurzschwert', preis: 35 },
      { id: 'breitschwert', stueck: 'breitschwert', preis: 50 },
      { id: 'streitaxt', stueck: 'streitaxt', preis: 50 },
      { id: 'langschwert', stueck: 'langschwert', preis: 60 },
      { id: 'pfeile', name: '10 Holzpfeile', gibt: { pfeile: 10 }, preis: 8 },
      { id: 'bolzen', name: '8 Bolzen', gibt: { bolzen: 8 }, preis: 8 },
      { id: 'schwer', name: '4 Schwere Pfeile', gibt: { schwerpfeile: 4 }, preis: 10 },
      { id: 'brand', name: '3 Brandpfeile', gibt: { brandpfeile: 3 }, preis: 10 },
      { id: 'federn', name: '10 Federn', gibt: { federn: 10 }, preis: 4 },
    ],
    ankauf: { holz: 2, steine: 3 },
    nimmt: ['waffen', 'boegen', 'pfeile'],
  },
  ruestung: {
    schmiede: true,
    waren: [
      { id: 'stiefel', stueck: 'stiefel', preis: 25 },
      { id: 'armschienen', stueck: 'armschienen', preis: 30 },
      { id: 'haertelder', stueck: 'haertelder', preis: 40 },
      { id: 'kettenhemd', stueck: 'kettenhemd', preis: 75 },
      { id: 'mantel', stueck: 'mantel', preis: 45 },
    ],
    ankauf: { felle: 6 },
    nimmt: ['ruestungen', 'kleidung'],
  },
  schmied: {
    schmiede: true,
    waren: [
      { id: 'stahlspitzen', stueck: 'stahlspitzen', preis: 30 },
      { id: 'pfeile', name: '5 Holzpfeile', gibt: { pfeile: 5 }, preis: 5 },
      { id: 'durch', name: '3 Durchschlagspfeile', gibt: { durchpfeile: 3 }, preis: 12 },
      { id: 'steine', name: '3 Feuersteine', gibt: { steine: 3 }, preis: 18 },
    ],
    ankauf: { steine: 3, holz: 2 },
    nimmt: ['waffen', 'pfeile', 'ruestungen'],
  },
  wirt: {
    waren: [
      { id: 'eintopf', name: 'Eintopf', text: 'Gleich hier essen: füllt die Lebensenergie auf', leben: 100, preis: 4 },
      { id: 'brot', name: 'Brot', text: 'Für unterwegs (K)', gibt: { brot: 1 }, preis: 3 },
      { id: 'braten', name: 'Wildbraten', text: 'Für unterwegs (K)', gibt: { braten: 1 }, preis: 9 },
      { id: 'kraut', name: 'Heilkraut', gibt: { kraeuter: 1 }, preis: 6 },
    ],
    ankauf: { fische: 4, fleisch: 4, felle: 5 },
  },
  waffenstadt: {
    schmiede: true,
    waren: [
      { id: 'kompositbogen', stueck: 'kompositbogen', preis: 90 },
      { id: 'armbrust', stueck: 'armbrust', preis: 60 },
      { id: 'breitschwert', stueck: 'breitschwert', preis: 50 },
      { id: 'streitaxt', stueck: 'streitaxt', preis: 50 },
      { id: 'langschwert', stueck: 'langschwert', preis: 60 },
      { id: 'bolzen', name: '8 Bolzen', gibt: { bolzen: 8 }, preis: 7 },
      { id: 'bodkin', stueck: 'bodkin', preis: 60 },
      { id: 'kriegsbogen', stueck: 'kriegsbogen', preis: 80 },
      { id: 'pfeile', name: '10 Holzpfeile', gibt: { pfeile: 10 }, preis: 7 },
      { id: 'schwer', name: '4 Schwere Pfeile', gibt: { schwerpfeile: 4 }, preis: 9 },
      { id: 'durch', name: '3 Durchschlagspfeile', gibt: { durchpfeile: 3 }, preis: 11 },
      { id: 'brand', name: '3 Brandpfeile', gibt: { brandpfeile: 3 }, preis: 9 },
      { id: 'federn', name: '10 Federn', gibt: { federn: 10 }, preis: 4 },
    ],
    ankauf: { holz: 2, steine: 3 },
    nimmt: ['waffen', 'boegen', 'pfeile'],
  },
  schwarzmarkt: {
    schmiede: true,
    waren: [
      { id: 'rabenbogen', stueck: 'rabenbogen', preis: 160 },
      { id: 'valenklinge', stueck: 'valenklinge', preis: 130 },
      { id: 'schattendolch', stueck: 'schattendolch', preis: 90 },
      { id: 'katzensohlen', stueck: 'katzensohlen', preis: 45 },
      { id: 'pfeile', name: '10 Holzpfeile', gibt: { pfeile: 10 }, preis: 6 },
      { id: 'gift', name: '3 Giftpfeile', gibt: { giftpfeile: 3 }, preis: 10 },
      { id: 'seil', name: '2 Seilpfeile', gibt: { seilpfeile: 2 }, preis: 10 },
      { id: 'stern', name: '1 Spezialpfeil', gibt: { sternpfeile: 1 }, preis: 18 },
      { id: 'kraut', name: 'Heilkraut', gibt: { kraeuter: 1 }, preis: 5 },
      { id: 'gift', name: '2 Giftfläschchen', text: 'Macht aus Holzpfeilen Giftpfeile', gibt: { gift: 2 }, preis: 10 },
      { id: 'falle', name: 'Falle', text: 'Mit L auslegen', gibt: { fallen: 1 }, preis: 12 },
    ],
    ankauf: { felle: 9, steine: 5, holz: 3, fische: 3, gift: 3 },
    nimmt: ['waffen', 'boegen', 'pfeile', 'ruestungen', 'kleidung'],
  },
  heerlager: {
    schmiede: true,
    waren: [
      { id: 'pfeile', name: '10 Holzpfeile', gibt: { pfeile: 10 }, preis: 4 },
      { id: 'kriegsbogen', stueck: 'kriegsbogen', preis: 70 },
      { id: 'kriegsaxt', stueck: 'kriegsaxt', preis: 110 },
      { id: 'armbrust', stueck: 'armbrust', preis: 50 },
      { id: 'bolzen', name: '8 Bolzen', gibt: { bolzen: 8 }, preis: 5 },
      { id: 'schwer', name: '4 Schwere Pfeile', gibt: { schwerpfeile: 4 }, preis: 7 },
      { id: 'durch', name: '3 Durchschlagspfeile', gibt: { durchpfeile: 3 }, preis: 9 },
      { id: 'brand', name: '3 Brandpfeile', gibt: { brandpfeile: 3 }, preis: 7 },
      { id: 'stern', name: '1 Spezialpfeil', gibt: { sternpfeile: 1 }, preis: 20 },
      { id: 'kraut', name: 'Heilkraut', gibt: { kraeuter: 1 }, preis: 4 },
      { id: 'bodkin', stueck: 'bodkin', preis: 50 },
      { id: 'schliff', stueck: 'schliff', preis: 35 },
      { id: 'kettenhemd', stueck: 'kettenhemd', preis: 60 },
      { id: 'federn', name: '10 Federn', gibt: { federn: 10 }, preis: 3 },
      { id: 'seil', name: '2 Seile', gibt: { seil: 2 }, preis: 5 },
      { id: 'falle', name: 'Falle', text: 'Mit L auslegen', gibt: { fallen: 1 }, preis: 10 },
    ],
    ankauf: { felle: 8, steine: 4, holz: 3, fische: 4, fleisch: 3 },
    nimmt: ['waffen', 'boegen', 'pfeile', 'ruestungen', 'kleidung'],
  },
  meisterhandel: {
    schmiede: true,
    waren: [
      { id: 'trank', name: 'Heiltrank', text: 'Füllt die Lebenskraft ganz auf (U)', gibt: { traenke: 1 }, preis: 28 },
      { id: 'nebel', name: 'Nebeltrank', text: 'Macht dich 25 Sekunden lang fast unsichtbar (O)', gibt: { nebeltraenke: 1 }, preis: 40 },
      { id: 'erz', name: 'Sternenerz', text: 'Für die vierte Verbesserung beim Schmied', gibt: { erz: 1 }, preis: 120 },
      { id: 'stern', name: '2 Spezialpfeile', gibt: { sternpfeile: 2 }, preis: 30 },
      { id: 'durch', name: '4 Durchschlagspfeile', gibt: { durchpfeile: 4 }, preis: 12 },
      { id: 'pfeile', name: '10 Holzpfeile', gibt: { pfeile: 10 }, preis: 5 },
    ],
    ankauf: { felle: 9, steine: 5, holz: 3, fische: 4 },
    nimmt: ['waffen', 'boegen', 'pfeile', 'ruestungen', 'kleidung'],
  },
  // Allgemeiner Händler: von allem etwas, kauft fast alles an
  haendler: {
    waren: [
      { id: 'pfeile', name: '10 Holzpfeile', gibt: { pfeile: 10 }, preis: 5 },
      { id: 'federn', name: '10 Federn', text: 'Für Pfeile am Lagerfeuer', gibt: { federn: 10 }, preis: 3 },
      { id: 'holz', name: '3 Holz', gibt: { holz: 3 }, preis: 10 },
      { id: 'steine', name: '3 Feuersteine', gibt: { steine: 3 }, preis: 18 },
      { id: 'seil', name: '2 Seile', text: 'Für Fallen und Seilpfeile', gibt: { seil: 2 }, preis: 6 },
      { id: 'falle', name: 'Falle', text: 'Mit L auslegen', gibt: { fallen: 1 }, preis: 14 },
      { id: 'seilpfeile', name: '2 Seilpfeile', gibt: { seilpfeile: 2 }, preis: 9 },
      { id: 'brot', name: 'Brot', text: 'Für unterwegs (K)', gibt: { brot: 1 }, preis: 3 },
      { id: 'aepfel', name: '3 Äpfel', text: 'Für unterwegs (K)', gibt: { aepfel: 3 }, preis: 3 },
      { id: 'kraut', name: 'Heilkraut', gibt: { kraeuter: 1 }, preis: 4 },
    ],
    ankauf: { felle: 8, steine: 4, holz: 3, fische: 4, fleisch: 3, seil: 2, gift: 3 },
  },
  // Kräuterhändler: Heilkräuter, Tränke und Gift
  kraeuter: {
    waren: [
      { id: 'kraut', name: 'Heilkraut', gibt: { kraeuter: 1 }, preis: 4 },
      { id: 'kraeuter', name: '3 Heilkräuter', gibt: { kraeuter: 3 }, preis: 11 },
      { id: 'trank', name: 'Heiltrank', text: 'Füllt die Lebensenergie ganz auf (U)', gibt: { traenke: 1 }, preis: 30 },
      { id: 'gift', name: 'Giftfläschchen', text: 'Macht aus Holzpfeilen Giftpfeile', gibt: { gift: 1 }, preis: 6 },
      { id: 'giftpfeile', name: '3 Giftpfeile', gibt: { giftpfeile: 3 }, preis: 9 },
      { id: 'aepfel', name: '3 Äpfel', text: 'Für unterwegs (K)', gibt: { aepfel: 3 }, preis: 3 },
    ],
    ankauf: { kraeuter: 3, gift: 3, fische: 3 },
  },
}

/** Was ein Laden für ein gebrauchtes Stück zahlt: zwei Fünftel des günstigsten Ladenpreises. Was kein Laden führt, kauft niemand. */
export function rueckkauf(id) {
  const preise = Object.values(LAEDEN).flatMap((l) => l.waren.filter((w) => w.stueck === id).map((w) => w.preis))
  return preise.length ? Math.max(1, Math.round(Math.min(...preise) * 0.4)) : null
}
