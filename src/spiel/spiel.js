import * as THREE from 'three'
import { AUSRUESTUNG, LAEDEN, PLAETZE, angelegtAus, fachVon, rueckkauf } from '../charakter/ausruestung.js'
import { FALLE, HANDWERK, NAHRUNG, QUESTSACHEN, ZUSATZBEUTE } from '../charakter/handwerk.js'
import { BAUARTEN, GRUND, PFEILARTEN, PFEILE, REZEPTE, besser, boegenVon, bogenVon, munition } from '../charakter/bogen.js'
import { AUSDAUER, KLINGEN, klingeVon, klingenVon, schaerfer } from '../charakter/klingen.js'
import { BAEUME, HERAUSFORDERUNGEN, MAX_STUFE, PUNKTE_JE_STUFE, zaehlerVon, TALENTE, VERBESSERUNGEN, VERBESSERUNG_MAX, anteil, epFuer, freiePunkte, gesamtwirkung, istAusgeruht, lernbar, neuAb, stufeVon, verbesserungsPreis, wandleTalente } from '../charakter/koennen.js'
import { AUSBAUTEN, AUSGERUHT, ERNTE_ALLE, ERNTE_MAX, ERTRAG, LAGERBAR, LAGERPLATZ, SCHLAF, ausbauStufe, ausbauVon, vorbereitungVon } from '../charakter/versteck.js'
import { VERSTECK_AB, kapitelNummer } from '../kapitel/index.js'
import { NACH_DEM_ENDE, mitRueckkehr, versprengte } from '../kapitel/rueckkehr.js'
import { malrec, verraeter } from '../three/figuren/leute.js'
import { lorian } from '../three/figuren/lorian.js'
import { bewegungsPose } from '../three/figuren/posen.js'
import { aufgabenStand } from './aufgaben.js'
import { Alltag } from './alltag.js'
import { neueOrte } from './bauwerke.js'
import { Bewohner } from './bewohner.js'
import { Film, anfangsFilm, endeFilm } from './film.js'
import { bueschel } from './natur.js'
import { Gegner, blickZu, winkelDiff } from './gegner.js'
import { Truppen } from './fraktionen.js'
import { Hochsitze, mitHochsitzen } from './hochsitze.js'
import { Himmelslauf } from './himmelslauf.js'
import { Nahkampf } from './nahkampf.js'
import { Schleichen } from './schleichen.js'
import { Pfeile } from './pfeile.js'
import { Quests } from './quests.js'
import { figurVon } from './questwesen.js'
import { ergaenze, LETZTES, kapitelStart, reiseStand, sichereStand, sicherePlatz, spielzeitVon } from './spielstand.js'
import { Spur } from './spur.js'
import { Ton } from './ton.js'
import { Truhen, VERSTECKT } from './truhen.js'
import { Verbuendeter } from './verbuendete.js'
import { Wildtier } from './wildtiere.js'

/**
 * Erlegte Tiere kommen nach 5 bis 10 Minuten Spielzeit wieder. Einzigartige Tiere der Geschichte bleiben tot:
 * Moorbestie und Bären (je einer im Gebiet, Großwild) sowie jedes Tier, das eine Quest als Ziel nennt.
 */
const TIER_ZURUECK = [300, 600]
const BLEIBT_TOT = new Set(['moorbestie', 'baer'])

/** Ids aller Tiere, die in den Quests eines Gebiets als Ziel vorkommen (Schritte mit ids). */
function questTiere(kap) {
  const tiere = new Set((kap.TIERE ?? []).map((t) => t.id))
  const ziele = new Set()
  for (const q of kap.QUESTS ?? []) for (const schritt of q.schritte ?? []) for (const id of schritt.ids ?? []) if (tiere.has(id)) ziele.add(id)
  return ziele
}
/** So weit muss Lorian weg sein, damit ein Tier nicht vor seinen Augen auftaucht. */
const TIER_ABSTAND = 60
/** In diesen Menüs steht das Spiel, die Uhr der Spielzeit läuft aber weiter (stand.pausenzeit). */
const PAUSE_ZUSTAENDE = new Set(['pause', 'karte', 'koennen', 'tagebuch', 'reise'])
/** So lange nach dem Überspringen mit Esc führt eine verlorene Maus nicht ins Pausenmenü. */
const NACH_ESC_MS = 1200
import { Wirkungen } from './wirkungen.js'
import { Zerbrechliches } from './zerbrechlich.js'
import { leseGrafik, pixeldichte, setzeSchatten, speichereGrafik } from './grafik.js'
import { leseAutospeichern } from './autospeichern.js'
import { leseVsync } from './fpsanzeige.js'
import { leseMeldedauer } from './meldedauer.js'
import { belichtung, leseHelligkeit, speichereHelligkeit } from './helligkeit.js'
import { Nachbild } from './nachbild.js'

const { damp, clamp, lerp, smoothstep } = THREE.MathUtils

/** Eine Fangfalle aus Holz und Seil: zwei Backen mit Zähnen, die zuschnappen. userData.backen: die beiden Backen. */
function falleBild() {
  const g = new THREE.Group()
  const holz = new THREE.MeshStandardMaterial({ color: 0x6b4a2a, roughness: 0.95 })
  const dunkel = new THREE.MeshStandardMaterial({ color: 0x3e2a18, roughness: 1 })
  const seil = new THREE.MeshStandardMaterial({ color: 0xb59a63, roughness: 1 })
  const teil = (geo, mat, x, y, z, eltern = g) => {
    const m = new THREE.Mesh(geo, mat)
    m.position.set(x, y, z)
    m.castShadow = true
    eltern.add(m)
    return m
  }
  for (const x of [-0.34, 0.34]) teil(new THREE.BoxGeometry(0.06, 0.05, 0.72), dunkel, x, 0.025, 0)
  teil(new THREE.CylinderGeometry(0.12, 0.13, 0.03, 12), holz, 0, 0.02, 0)
  teil(new THREE.TorusGeometry(0.1, 0.018, 6, 16).rotateX(Math.PI / 2), seil, 0.22, 0.03, 0.22)
  const backen = [-1, 1].map((seite) => {
    const dreh = new THREE.Group()
    dreh.position.set(0, 0.04, seite * 0.34)
    g.add(dreh)
    teil(new THREE.BoxGeometry(0.66, 0.04, 0.05), holz, 0, 0, 0, dreh)
    for (let i = 0; i < 6; i++) teil(new THREE.ConeGeometry(0.025, 0.09, 5).rotateX(-seite * Math.PI / 2), dunkel, -0.27 + i * 0.108, 0, -seite * 0.06, dreh)
    return dreh
  })
  g.userData.backen = backen
  return g
}
// Einzahl, Mehrzahl, Höchstzahl
const VORRAT = {
  pfeile: ['Holzpfeil', 'Holzpfeile', 40],
  schwerpfeile: ['Schwerer Pfeil', 'Schwere Pfeile', 15],
  durchpfeile: ['Durchschlagspfeil', 'Durchschlagspfeile', 12],
  brandpfeile: ['Brandpfeil', 'Brandpfeile', 12],
  giftpfeile: ['Giftpfeil', 'Giftpfeile', 12],
  seilpfeile: ['Seilpfeil', 'Seilpfeile', 6],
  sternpfeile: ['Spezialpfeil', 'Spezialpfeile', 5],
  bolzen: ['Bolzen', 'Bolzen', 20],
  kraeuter: ['Heilkraut', 'Heilkräuter', 5],
  holz: ['Holz', 'Holz', 10],
  steine: ['Feuerstein', 'Feuersteine', 10],
  felle: ['Fell', 'Felle', 10],
  fische: ['Fisch', 'Fische', 10],
  traenke: ['Heiltrank', 'Heiltränke', 5],
  nebeltraenke: ['Nebeltrank', 'Nebeltränke', 3],
  erz: ['Sternenerz', 'Sternenerz', 9],
  federn: ['Feder', 'Federn', 40],
  seil: ['Seil', 'Seile', 8],
  gift: ['Giftfläschchen', 'Giftfläschchen', 6],
  fallen: ['Falle', 'Fallen', 5],
  aepfel: ['Apfel', 'Äpfel', 10],
  brot: ['Brot', 'Brote', 6],
  fleisch: ['Wildfleisch', 'Wildfleisch', 8],
  fischbraten: ['Gebratener Fisch', 'Gebratene Fische', 6],
  braten: ['Wildbraten', 'Wildbraten', 6],
  muenzen: ['Münze', 'Münzen', 9999],
}
const NEBEL = 25 // Sekunden, die ein Nebeltrank Lorian verbirgt
const FELLE_KOECHER = 3
/** So weit muss die Sehne mindestens gezogen sein, damit beim Loslassen ein Pfeil fliegt. */
const MIN_ZUG = 0.2
/** Ausdauer je Sekunde Rennen (voll sind 100) und ab welchem Anteil Lorian nach dem Erschöpfen wieder rennen kann. */
const SPRINT_KOSTEN = 12
const SPRINT_WIEDER = 0.25
const SELBST_NACHLEGEN = 1.1 // Sekunden, nach denen Lorian ohne R den nächsten Pfeil holt
const MUEDE = 3.5 // Sekunden bei voller Spannung, bis der Arm zittert
// Was bestimmte Gegner manchmal an besonderen Pfeilen dabeihaben: [Pfeil, Anzahl, Wahrscheinlichkeit]
const KOECHERFUND = {
  bogen: ['schwerpfeile', 2, 0.35], banditbogen: ['brandpfeile', 2, 0.4], elitebogen: ['durchpfeile', 3, 0.5], bandit: ['brandpfeile', 1, 0.2],
  spion: ['giftpfeile', 2, 0.6], ritter: ['durchpfeile', 2, 0.35], wache: ['durchpfeile', 1, 0.2], leibwache: ['durchpfeile', 2, 0.3],
  schwert: ['schwerpfeile', 1, 0.2], elite: ['schwerpfeile', 2, 0.35], hauptmann: ['seilpfeile', 1, 0.6],
  soeldner: ['durchpfeile', 2, 0.4], spaeher: ['giftpfeile', 1, 0.3],
}
const SPUR_GEDULD = 100 // Sekunden, bis der Kompass bei der Fährte hilft
const SICHERN_ALLE = 60 // Sekunden zwischen zwei automatischen Speicherungen
const TAGESZEIT_MELDUNG = {
  Morgendämmerung: 'Morgendämmerung: Noch schlafen die meisten',
  'Früher Morgen': 'Früher Morgen: Die Wachen lösen sich ab',
  Morgen: 'Morgen: Die Bewohner sind bei der Arbeit',
  Vormittag: 'Vormittag: Die Sonne steigt',
  Mittag: 'Mittag: Im hellen Licht fällst du leichter auf',
  Nachmittag: 'Nachmittag: Die Schatten werden länger',
  Abend: 'Es wird Abend: Lange Schatten bieten Deckung',
  Nacht: 'Nacht: Wachwechsel, danach schlafen viele',
}
// Zweiter Text: nachts
const WETTER_MELDUNG = {
  klar: ['Die Wolken reißen auf: Sonnenschein', 'Der Himmel klart auf, die Sterne kommen hervor'],
  wolkig: 'Wolken ziehen auf',
  nebel: 'Nebel zieht auf: Die Wachen sehen dich später',
  regen: 'Regen: dämpft Schritte, nimmt den Wachen die Sicht',
  gewitter: 'Gewitter: Donner übertönt dich, Blitze verraten dich',
  schnee: 'Schneefall: verschluckt Sicht und Geräusche',
  sturm: 'Starker Wind: übertönt Schritte, treibt Pfeile ab',
}
/** Wo ein befreiter Gefangener steht: neben dem Käfig oder vor der Zellentür am Gang. */
const befreitBei = (d) => (d.personX !== undefined ? [d.x, d.z + 1.4] : [d.x + 1.6, d.z])

/** Das laufende Spiel. React liest den Anzeigezustand über abonniere() und hud. */
export class Spiel {
  zeit = 0
  zustand = 'einleitung' // einleitung | film | laeuft | pause | karte | koennen | reise | dialog | handel | tot | ende
  film = null
  auffaellig = false // sehen duldende Wachen hin?
  gesucht = 0
  frevel = 0
  tasten = new Set()
  hoerer = new Set()
  meldungen = []
  /** Große goldene Anzeige „Stufe X erreicht!“ in der Bildmitte */
  aufstieg = null
  treffer = 0
  aufraeumen = []

  constructor(container, stand) {
    this.container = container
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    this.grafik = leseGrafik() // Auflösung und Schatten aus den Optionen
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = belichtung(leseHelligkeit())
    this.renderer.shadowMap.enabled = true
    container.append(this.renderer.domElement)
    this.kamera = new THREE.PerspectiveCamera(60, 1, 0.08, 900)
    this.ton = new Ton()

    this.kap = mitHochsitzen(mitRueckkehr(kapitelNummer(stand?.kapitel ?? 1)))
    const { START, SOLDATEN, TIERE, SPUR, BEWOHNER = [], VERBUENDETE = [] } = this.kap
    neueOrte()
    this.welt = this.kap.baue(this.renderer)
    setzeSchatten(this.renderer, this.welt.szene, this.grafik.schatten)
    this.nachbild = new Nachbild(this.renderer, this.welt.szene, this.kamera)
    this.aufraeumen.push(() => this.nachbild.dispose())
    this.stand = {
      ...kapitelStart(this.kap.KAPITEL.nummer),
      leben: 100, x: START.x, z: START.z, blick: START.blick, spielzeit: 0,
      ...stand,
      erledigt: new Set(stand?.erledigt ?? []),
      gezeigt: new Set(stand?.gezeigt ?? []),
      orte: new Set(stand?.orte ?? []),
    }
    const s = this.stand
    // Lorians Versteck hat keine Geschichte, die zu Ende gehen könnte.
    this.imVersteck = Boolean(this.kap.KAPITEL.versteck)
    if (this.imVersteck) s.fertig = true
    if (s.fertig) s.erledigt.add(NACH_DEM_ENDE)
    // Malrec ist besiegt: In Valenfurt beginnt eine neue Zeit.
    const heimkehr = s.frei > LETZTES && s.fertig && this.kap.KAPITEL.nummer === 7
    this.heimkehr = heimkehr
    if (heimkehr) s.erledigt.add('reich:frei')
    s.bogen = bogenVon(s)
    s.klinge = klingeVon(s)
    if (!PFEILE[s.pfeilart]) s.pfeilart = 'pfeile'
    this.hochsitze = new Hochsitze(this)
    this.quests = new Quests(this)
    this.neuesKapitel = !stand?.erledigt
    s.talente = wandleTalente(s.talente)
    s.zaehler = { ...s.zaehler }
    s.angelegt = { ...s.angelegt }
    /** Ausgelegte Fallen: { pos, bild, scharf, zu }. Ungesprungene zählen weiter zum Vorrat. */
    this.gelegt = []
    s.ausbau = { ...s.ausbau }
    s.lager = { ...s.lager }
    s.studiert = [...(s.studiert ?? [])]
    // Eine Vorbereitung gilt für den Weg hinaus und endet mit der Rückkehr ins Versteck.
    const plan = vorbereitungVon(s.vorbereitung)
    if (this.imVersteck && plan && s.unterwegs) {
      s.vorbereitung = null
      this.nachricht(`Zurück im Versteck: „${plan.name}“ ist aufgebraucht`)
    }
    s.unterwegs = !this.imVersteck && Boolean(s.vorbereitung)
    this.bonus = gesamtwirkung(s)
    this.ausgeruht = istAusgeruht(s)
    s.leben = Math.min(s.leben, this.maxLeben)
    if (this.imVersteck) s.versteckBekannt = true
    else if ((s.frei ?? 1) >= VERSTECK_AB && !s.versteckBekannt) {
      s.versteckBekannt = true
      this.nachricht('Neu auf der Reisekarte: Lorians Versteck (Esc, dann Reisen)')
    }
    // Was ein älterer Spielstand schon erreicht hat, zählt gleich für die Herausforderungen.
    this.zaehle('stufe', stufeVon(s.ep), true)
    this.zaehle('waffen', boegenVon(s).length + klingenVon(s).length, true)
    this.zaehle('titel', (s.titel ?? []).length, true)
    this.zaehle('vielseitig', new Set(TALENTE.filter((t) => (s.talente[t.id] ?? 0) > 0).map((t) => t.baum)).size, true)
    this.#zaehleBaeume(s.talente)
    this.zaehle('ep', s.ep, true)
    this.zaehle('besitz', s.muenzen ?? 0, true)
    this.zaehle('rabatt', s.rabatt ?? 0, true)
    this.zaehle('ausruestung', s.ausruestung.length, true)
    const held = lorian()
    held.nimm(AUSRUESTUNG[s.bogen])
    held.zieh(s.klinge, AUSRUESTUNG[s.klinge])
    this.spieler = {
      held, lebt: true, pos: new THREE.Vector3(s.x, this.welt.hoehe(s.x, s.z, s.y), s.z), v: new THREE.Vector3(),
      blick: s.blick, phase: 0, tempo: 0, ducken: 0, zielen: 0, zug: 0, schlag: -1, luft: 0, versteckt: false,
      ausweichen: 0, schutz: 0, gezogen: 0, fall: 0,
      aufgelegt: true, lege: 0, ohnePfeil: 0, gespannt: 0, schlagart: 0, wehr: 0, deckung: 0,
    }
    this.zoom = 1
    this.schwank = { x: 0, y: 0, stark: 0 }
    this.gier = s.blick
    this.nick = -0.08
    this.kameraWeite = 3
    this.welt.szene.add(held.figur)

    this.pfeile = new Pfeile(this)
    this.wirkungen = new Wirkungen(this)
    this.nahkampf = new Nahkampf(this)
    // wenn: [Entscheidung, Wert] aus einem Dialog, auch aus früheren Kapiteln
    this.freunde = VERBUENDETE.filter((d) => !d.wenn || (d.wenn.length > 1 ? s.wahl[d.wenn[0]] === d.wenn[1] : s.wahl[d.wenn[0]])).map((d, i) => new Verbuendeter(this, d, i))
    this.truppen = new Truppen(this)
    // In der befreiten Hauptstadt gibt es keine Soldaten Malrecs mehr.
    this.gegner = (heimkehr ? [] : SOLDATEN).filter((d) => !s.erledigt.has(d.id) || d.kniet).map((d) => new Gegner(this, d))
    if (s.fertig && !heimkehr) this.gegner.push(...versprengte(this.kap, s).map((d) => new Gegner(this, d)))
    // Wiederkehrende Tiere sind da, solange sie nicht auf ihre Rückkehr warten (stand.tierZurueck: id -> Gesamtspielzeit).
    const einzig = questTiere(this.kap)
    this.kommtWieder = (d) => !BLEIBT_TOT.has(d.art) && !einzig.has(d.id)
    this.tiere = TIERE.filter((d) => (this.kommtWieder(d) ? s.tierZurueck?.[d.id] === undefined : !s.erledigt.has(d.id))).map((d) => new Wildtier(this, d))
    this.bewohner = BEWOHNER.map((d) => new Bewohner(this, d))
    this.alltag = new Alltag(this)
    this.leichen = []
    this.spur = SPUR ? new Spur(this.welt.szene, this.welt.hoehe, SPUR.wege) : null
    this.spurZeit = 0
    this.#punkteAufstellen()
    this.welt.zeigeAusbau?.((id) => ausbauStufe(s, id))
    if (this.imVersteck) this.#ernte()
    for (const p of this.kap.PUNKTE) if (p.schalter && s.erledigt.has(p.id)) this.welt.schalte?.(p.schalter, true)
    for (const e of this.kap.EREIGNISSE ?? []) {
      if (e.schalterAn && s.erledigt.has(`${e.id}:an`)) this.welt.schalte?.(e.schalterAn, true)
      if (e.schalterFertig && s.erledigt.has(e.id)) this.welt.schalte?.(e.schalterFertig, true)
    }
    this.zerbrechlich = new Zerbrechliches(this)
    this.welt.scheiben.forEach((x, i) => (x.id = `scheibe${i}`))
    this.schleichen = new Schleichen(this)
    this.himmelslauf = new Himmelslauf(this, this.kap.KAPITEL.nummer, s.stunde, s.fertig)
    // Die Heimkehr nach dem Sieg beginnt an einem klaren Morgen.
    if (heimkehr && !s.wahl.rolle) {
      this.himmelslauf.stunde = 8.5
      this.himmelslauf.setzeWetter('klar', true)
    }
    this.quests.stelleAuf()
    this.#eingabe()

    const beobachter = new ResizeObserver(() => this.#groesse())
    beobachter.observe(container)
    this.aufraeumen.push(() => beobachter.disconnect())
    this.#groesse()
    this.hud = this.#hud()
    this.#kamera(1)
    this.uhr = performance.now()
    this.renderer.setAnimationLoop(() => this.#bild())
  }

  // ---------- Verbindung zur Oberfläche ----------
  abonniere = (fn) => {
    this.hoerer.add(fn)
    return () => this.hoerer.delete(fn)
  }

  leseHud = () => this.hud

  get maxLeben() {
    return 100 + this.bonus.leben
  }

  /** Schlüssel der Pfeile oder Bolzen, die gerade verschossen werden. */
  get munition() {
    return munition(this.stand)
  }

  get #armbrust() {
    return this.munition === 'bolzen'
  }

  get imKampf() {
    return this.gegner.some((g) => g.lebt && g.zustand === 'kampf')
  }

  /** Uhrzeit im Spiel als „HH:MM“ (24 Stunden). */
  #tageszeit() {
    const h = this.himmelslauf?.stunde
    if (!Number.isFinite(h)) return ''
    const min = Math.floor((((h % 24) + 24) % 24) * 60)
    return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
  }

  /** Für die Anzeige: "Tageszeit|Wetter|Art|Windrichtung in Grad auf dem Bildschirm oder leer". */
  #wetterAnzeige() {
    const h = this.himmelslauf
    if (!h) return ''
    let pfeil = ''
    if (h.wert.wind > 0.35 && h.innen < 0.5) {
      // Der Wind weht in Richtung windWinkel; 0 Grad: vom Betrachter weg in das Bild hinein.
      const grad = THREE.MathUtils.radToDeg(winkelDiff(this.gier, h.windWinkel + Math.PI))
      pfeil = String(Math.round(grad / 15) * 15)
    }
    return `${h.tageszeit}|${h.wettername}|${h.lage}|${pfeil}`
  }

  #hud() {
    const s = this.stand
    const sp = this.spieler
    let gefahr = 0
    let alarm = false
    for (const g of this.gegner) {
      if (!g.lebt || g.wartet) continue
      if (g.zustand === 'kampf') alarm = true
      gefahr = Math.max(gefahr, g.entdeckt)
    }
    return {
      zustand: this.zustand,
      leben: Math.ceil((s.leben / this.maxLeben) * 100),
      lebenZahl: Math.ceil(s.leben),
      maxLeben: this.maxLeben,
      stufe: stufeVon(s.ep),
      punkte: freiePunkte(s),
      erfahrung: Math.round(anteil(s.ep) * 50) / 50,
      film: this.film ? `${this.film.nr}:${this.film.text}` : null,
      gespeichert: this.zeit - (this.gesichert ?? -9) < 1.8,
      himmel: this.himmelslauf.text,
      pfeilart: this.munition,
      pfeile: s[this.munition],
      koecher: [...PFEILARTEN, 'bolzen'].map((k) => s[k]).join(),
      bogen: s.bogen,
      zoom: sp.zielen > 0.5 ? Math.round(this.zoom * 10) / 10 : 1,
      aufgelegt: sp.aufgelegt,
      kraeuter: s.kraeuter,
      traenke: s.traenke,
      nebeltraenke: s.nebeltraenke,
      nebel: this.verhuellt,
      quests: this.quests.kurz,
      material: ['holz', 'federn', 'steine', 'felle', 'seil', 'gift', 'erz'].filter((k) => s[k] > 0).map((k) => this.menge(k)).join(', '),
      essen: Object.keys(NAHRUNG).reduce((n, k) => n + (s[k] ?? 0), 0),
      fallen: Math.max(0, (s.fallen ?? 0) - this.gelegt.length),
      muenzen: s.muenzen,
      tageszeit: this.#tageszeit(),
      wetter: this.#wetterAnzeige(),
      // Ältere Spielstände kennen nur die Zeit des einzelnen Kapitels.
      zeit: Math.floor(spielzeitVon(s)),
      ausruestung: s.ausruestung.length,
      waffe: AUSRUESTUNG[s.klinge].name,
      klinge: s.klinge,
      // Erfahrung auf dieser Stufe als „gesammelt/nötig“, auf der Höchststufe leer
      ep: stufeVon(s.ep) >= MAX_STUFE ? '' : `${s.ep - epFuer(stufeVon(s.ep))}/${epFuer(stufeVon(s.ep) + 1) - epFuer(stufeVon(s.ep))}`,
      ausdauer: Math.round((this.nahkampf.ausdauer / this.nahkampf.voll) * 50) * 2,
      deckt: this.nahkampf.deckt,
      laedt: this.nahkampf.laedt > 0 ? Math.min(1, Math.round(this.nahkampf.laedt * 10) / 9) : 0,
      ruf: this.rufBis > this.zeit ? this.ruf : null,
      angriff: this.#angriff(),
      boss: this.#boss(),
      lage: this.#lage(),
      kampf: this.#kampf(),
      hinweis: this.zustand === 'laeuft' ? (this.moeglich?.text ?? null) : null,
      meldungen: this.meldungen.map((m) => m.text).join('\n'),
      aufstieg: this.aufstieg && this.zeit < this.aufstieg.bis ? `${this.aufstieg.nr}:${this.aufstieg.stufe}:${this.aufstieg.hoechst ? 1 : 0}` : null,
      ort: this.ortMeldung?.text ?? null,
      aufgaben: this.aufgaben().map((a) => `${a.id}:${a.stand}`).join(),
      gefahr: alarm ? 1 : Math.round(gefahr * 20) / 20,
      alarm,
      heimlich: this.schleichen.anzeige,
      stimme: this.schleichen.stimmeBis > this.zeit ? this.schleichen.stimme : null,
      kennung: this.schleichen.kennungBis > this.zeit ? this.schleichen.kennung : null,
      zielen: sp.zielen > 0.5,
      zug: Math.round(sp.zug * 25) / 25,
      treffer: this.treffer > 0 ? this.trefferArt : null,
      kopftreffer: this.kopfBis > this.zeit ? this.kopfWeite : 0,
      verletzt: this.blutung > 0,
      // Was aus dem Versteck nachwirkt: Vorbereitung und Erholung
      nachwirkung: [vorbereitungVon(s.vorbereitung)?.name, this.ausgeruht && 'Ausgeruht'].filter(Boolean).join(' · '),
      dialog: this.dialog ? `${this.dialog.punkt.id}:${this.dialog.seite}:${this.dialog.waehlt ? 'wahl' : ''}:${this.dialog.option ? 'antwort' : ''}` : null,
      lauscht: this.lauscht ?? null,
    }
  }

  /** Holt jemand außerhalb des Blickfelds aus? Winkel in Grad vom oberen Bildrand, mit ! bei einem schweren Hieb. */
  #angriff() {
    const { pos } = this.spieler
    const g = this.gegner.find((q) => q.lebt && q.schlag >= 0 && q.schlag < 0.52 && q.gegenueber === this.spieler && Math.abs(winkelDiff(blickZu(pos, q.pos), this.gier)) > 0.75)
    if (!g) return null
    return `${Math.round((winkelDiff(this.gier, blickZu(pos, g.pos)) * 18) / Math.PI) * 10}${g.wucht ? '!' : ''}`
  }

  /** Ein Boss im Kampf: "Name:Anteil des Lebens". */
  #boss() {
    const b = this.gegner.find((g) => g.werte.boss && g.lebt && g.zustand === 'kampf' && g.pos.distanceTo(this.spieler.pos) < 40)
    return b ? `${b.werte.name}:${Math.max(0, Math.round((b.leben / b.werte.leben) * 100) / 100)}` : null
  }

  /** Was die duldenden Wachen in der Nähe gerade von Lorian halten. */
  #lage() {
    const p = this.spieler.pos
    if (!this.gegner.some((g) => g.duldet && g.lebt && g.pos.distanceTo(p) < 32)) return null
    if (this.jagd) return 'Der ganze Palast sucht dich'
    if (this.verboten) return 'Verbotener Bereich'
    if (this.gesucht > 0) return 'Die Wachen suchen dich'
    if (this.bote) return 'Botschaft dabei: halte Abstand zu Wachen'
    return this.auffaellig ? 'Du fällst auf' : 'Unauffällig'
  }

  /** Das laufende Kampfereignis mit den schon besiegten Gegnern. */
  #kampf() {
    if (this.quests.lage) return this.quests.lage
    const { erledigt } = this.stand
    const { x, z } = this.spieler.pos
    const e = this.kap.EREIGNISSE?.find((q) => q.lage && erledigt.has(`${q.id}:an`) && !erledigt.has(q.id) && (!q.r || Math.hypot(q.x - x, q.z - z) < q.r + 25))
    if (!e) return null
    return e.gegner.length > 1 ? `${e.lage}: ${e.gegner.filter((id) => erledigt.has(id)).length}/${e.gegner.length}` : e.lage
  }

  menge(art, n = this.stand[art]) {
    return `${n} ${VORRAT[art][n === 1 ? 0 : 1]}`
  }

  #melde() {
    const neu = this.#hud()
    if (Object.keys(neu).every((k) => neu[k] === this.hud[k])) return
    this.hud = neu
    this.hoerer.forEach((fn) => fn())
  }

  aufgaben() {
    return aufgabenStand(this.kap, this.stand)
  }

  /** Punkte, die Kompass und Karte zeigen. */
  marken() {
    const { erledigt, gezeigt } = this.stand
    const punkte = this.kap.PUNKTE.filter((p) => !erledigt.has(p.id) && (!p.nach || erledigt.has(p.nach)) && (p.markiert || gezeigt.has(p.id)) && !p.bis?.some((o) => this.stand.orte.has(o)))
    return [...punkte, ...this.quests.marken()]
  }

  /** Wirkt gerade ein Nebeltrank? */
  get verhuellt() {
    return this.zeit < (this.nebelBis ?? 0)
  }

  nachricht(text) {
    // So lange sichtbar, wie unter Optionen → Spiel eingestellt (Standard 10 Sekunden)
    // Jeder Satz endet mit einem Satzzeichen: fehlt es, kommt ein Punkt dazu
    text = String(text).trim()
    if (text && !/[.!?…:]["“”»)]?$/.test(text)) text += '.'
    this.meldungen = [...this.meldungen.slice(-3), { text, bis: this.zeit + leseMeldedauer() }]
  }

  /** weite: Entfernung eines Pfeiltreffers in Metern. */
  zeigeTreffer(teil, weite = 0) {
    this.treffer = 0.25
    this.trefferArt = teil
    if (teil !== 'kopf' || !weite) return
    this.kopfBis = this.zeit + 1.3
    this.kopfWeite = weite
  }

  /** Kurzer Ausruf in der Bildmitte. */
  zeigeRuf(text, schlecht = false) {
    this.ruf = `${schlecht ? '!' : ''}${text}`
    this.rufBis = this.zeit + 1.1
  }

  /** Hält die Zeit für einen Wimpernschlag fast an, damit ein Treffer Gewicht bekommt. */
  bremse(dauer) {
    this.gebremst = dauer
  }

  // ---------- Ablauf ----------
  spiele() {
    if (['tot', 'ende', 'dialog', 'film'].includes(this.zustand)) return
    this.ton.starte()
    if (this.neuesKapitel) {
      this.neuesKapitel = false
      return this.zeigeFilm(anfangsFilm(this.kap))
    }
    this.zustand = 'laeuft'
    this.#fangeMaus()
  }

  // ---------- Zwischensequenzen ----------
  /** danach: was nach der letzten Einstellung geschieht. Ohne danach geht das Spiel weiter. */
  zeigeFilm(einstellungen, danach) {
    this.zustand = 'film'
    this.tasten.clear()
    this.schussWunsch = this.linksAbzug = this.rechtsGedrueckt = this.mitteGedrueckt = false
    this.vorFilm = { stunde: this.himmelslauf.stunde, lage: this.himmelslauf.lage, wert: { ...this.himmelslauf.wert } }
    this.spieler.held.figur.visible = true
    this.film = new Film(this, einstellungen, danach)
  }

  filmEnde(danach) {
    this.film = null
    Object.assign(this.himmelslauf, this.vorFilm)
    this.kamera.fov = 60
    this.kamera.updateProjectionMatrix()
    if (danach) return danach()
    this.zustand = 'laeuft'
    this.#kamera(1)
    // Nach Esc die Maus nicht einfangen: Esc gibt sie im Browser gleich wieder frei. Der nächste Klick fängt sie ein.
    if (!this.#geradeUebersprungen()) this.#fangeMaus()
  }

  #geradeUebersprungen() {
    return performance.now() - (this.uebersprungen ?? -Infinity) < NACH_ESC_MS
  }

  filmWeiter(alles) {
    if (this.zustand !== 'film') return
    if (alles) {
      this.uebersprungen = performance.now()
      this.film.nr = this.film.einstellungen.length - 1
    }
    this.film.weiter()
  }

  /** Nach dem Ende eines Kapitels bleibt Lorian im Gebiet. */
  bleibe() {
    this.beendet = false
    this.zustand = 'laeuft'
    this.ton.starte()
    this.#kamera(1)
    this.#fangeMaus()
    this.speichere()
  }

  /** Das Können-Fenster, mit I bei den Fähigkeiten, mit Tab im Inventar. */
  /** reiter: dieser Bereich zuerst. allein: nur dieser Bereich, ohne die anderen Reiter (aus dem Pausenmenü). */
  oeffneKoennen(reiter = null, allein = false) {
    this.koennenReiter = reiter
    this.koennenAllein = allein
    this.pausiere('koennen')
  }

  /** Schließt Tagebuch, Können, Inventar, Karte oder Reisekarte: zurück ins Pausenmenü, wenn es von dort kam, sonst weiterspielen. */
  schliesseMenue() {
    if (!this.ausPause) return this.spiele()
    this.ausPause = false
    this.zustand = 'pause'
    this.tasten.clear()
  }

  pausiere(zustand = 'pause') {
    // Von einem Menü ins nächste, zum Beispiel von der Pause zur Reisekarte
    if (!['laeuft', 'pause', 'karte', 'koennen', 'tagebuch'].includes(this.zustand) || (this.zustand !== 'laeuft' && zustand === 'pause')) return
    // Aus dem Pausenmenü geöffnet? Dann führt Schließen dorthin zurück.
    if (this.zustand === 'laeuft') this.ausPause = false
    else if (this.zustand === 'pause') this.ausPause = true
    this.zustand = zustand
    this.tasten.clear()
    this.schleichen.wurf = null
    this.schussWunsch = this.linksAbzug = this.rechtsGedrueckt = this.mitteGedrueckt = false
    this.ton.stumm()
    if (document.pointerLockElement) document.exitPointerLock()
  }

  #fangeMaus() {
    // Manche Umgebungen erlauben kein Einfangen; dann steuert die freie Maus die Kamera.
    try {
      this.renderer.domElement.requestPointerLock()?.then?.(() => {
        // Bis der Browser so weit ist, kann schon ein Laden oder Menü offen sein, das die Maus braucht.
        if ((this.zustand !== 'laeuft' && this.zustand !== 'dialog') || this.dialog?.waehlt) document.exitPointerLock()
      }, () => {})
    } catch {
      /* siehe oben */
    }
  }

  #eingabe() {
    const an = (ziel, name, fn, opt) => {
      ziel.addEventListener(name, fn, opt)
      this.aufraeumen.push(() => ziel.removeEventListener(name, fn, opt))
    }
    const flaeche = this.renderer.domElement
    an(window, 'keydown', (e) => {
      if (e.repeat) return
      if (this.zustand === 'film' && ['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code)) {
        e.preventDefault()
        this.filmWeiter(e.code === 'Escape')
        return
      }
      // I öffnet das Inventar und schließt es auch wieder; Tab tut dort nichts
      if (this.zustand === 'koennen' && e.code === 'Tab') return e.preventDefault()
      if (this.zustand === 'koennen' && ['KeyI', 'Escape'].includes(e.code)) {
        e.preventDefault()
        return this.schliesseMenue()
      }
      if (this.zustand === 'tagebuch' && ['KeyJ', 'Escape'].includes(e.code)) return this.schliesseMenue()
      if (this.zustand === 'reise' && e.code === 'Escape') return this.schliesseMenue()
      if (this.zustand === 'dialog' && this.dialog.waehlt) {
        const n = Number(/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1])
        if (n) this.waehle(n - 1)
        return
      }
      if (this.zustand === 'dialog' && ['KeyE', 'Enter', 'Space'].includes(e.code)) {
        e.preventDefault()
        this.dialogWeiter()
        return
      }
      if (this.zustand === 'karte' && ['KeyM', 'Escape'].includes(e.code)) return this.schliesseMenue()
      if (this.zustand === 'handel' && ['KeyE', 'Escape'].includes(e.code)) return this.schliesseLaden()
      if (this.zustand === 'versteck' && ['KeyE', 'Escape'].includes(e.code)) return this.schliesseStation()
      if (this.zustand !== 'laeuft') return
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault()
      this.tasten.add(e.code)
      // Bewegen und Kämpfen holt Lorian aus dem Versteck.
      if (this.spieler.versteck && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyX', 'KeyF', 'KeyC', 'KeyV', 'KeyR'].includes(e.code)) return this.schleichen.heraus()
      if (e.code === 'KeyT' && !this.schleichen.traegt) this.schleichen.wurf = true
      if (e.code === 'KeyN') this.schleichen.pfeife()
      if (e.code === 'KeyE') this.#benutze()
      if (e.code === 'KeyH') this.#heile()
      if (e.code === 'KeyU') this.#trinke()
      if (e.code === 'KeyO') this.#verhuelle()
      if (e.code === 'KeyC') {
        this.geduckt = !this.geduckt
        this.strgDuckt = false
      }
      if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && !document.fullscreenElement && !this.strgHinweis) {
        this.strgHinweis = true
        this.nachricht('Strg+W schließt im Fenster den Tab: Vollbild sperrt das')
      }
      if (e.code === 'KeyX' || (e.code === 'Space' && this.spieler.zielen >= 0.5)) this.#weicheAus()
      if (e.code === 'KeyQ') this.wechslePfeil()
      if (e.code === 'KeyR') this.#legeNach()
      if (e.code === 'KeyB') this.wechsleBogen()
      if (e.code === 'KeyG') this.wechsleKlinge()
      if (e.code === 'KeyF') this.nahkampf.schlage(true)
      if (e.code === 'KeyM') this.pausiere('karte')
      if (e.code === 'KeyI') this.oeffneKoennen('Inventar')
      if (e.code === 'Tab') this.wechsleWaffe()
      if (e.code === 'KeyK') this.iss()
      if (e.code === 'KeyL') this.#legeFalle()
      if (e.code === 'KeyJ') this.pausiere('tagebuch')
      if (e.code === 'KeyP' || e.code === 'Escape') this.pausiere()
      if (e.code === 'Space' && this.spieler.amBoden && this.spieler.zielen < 0.5 && !this.spieler.klettert) {
        this.spieler.v.y = 5.4
        this.geduckt = false
      }
    })
    an(window, 'keyup', (e) => {
      this.tasten.delete(e.code)
      if (e.code !== 'KeyT' || !this.schleichen.wurf) return
      this.schleichen.wurf = null
      if (this.zustand === 'laeuft') this.schleichen.wirf()
    })
    an(window, 'blur', () => this.pausiere())
    an(flaeche, 'contextmenu', (e) => e.preventDefault())
    an(flaeche, 'mousedown', (e) => {
      if (this.zustand !== 'laeuft') return
      // Startete das Spiel ohne Klick (fortgesetzter Spielstand), weckt der erste Klick den Ton.
      if (this.ton.ctx?.state === 'suspended') this.ton.starte()
      if (!document.pointerLockElement) this.#fangeMaus()
      this.schleichen.heraus()
      if (e.button === 2) this.rechtsGedrueckt = true
      if (e.button === 1) {
        e.preventDefault()
        this.mitteGedrueckt = true
      }
      if (e.button === 0) {
        // Beim Zielen: links gedrückt halten, der Pfeil fliegt erst beim Loslassen
        if (this.rechtsGedrueckt) this.linksAbzug = true
        else this.nahkampf.druecke()
      }
    })
    an(window, 'mouseup', (e) => {
      if (e.button === 2) this.rechtsGedrueckt = false
      if (e.button === 1) this.mitteGedrueckt = false
      if (e.button === 0) {
        if (this.linksAbzug && this.rechtsGedrueckt && this.zustand === 'laeuft') this.schussWunsch = true
        this.linksAbzug = false
        this.nahkampf.lasse()
      }
    })
    an(flaeche, 'wheel', (e) => {
      e.preventDefault()
      if (this.zustand !== 'laeuft') return
      // Ohne zu zielen wählt das Mausrad den Pfeiltyp, beim Zielen zoomt es.
      if (!this.rechtsGedrueckt) {
        if (!e.deltaY || performance.now() - (this.radZuletzt ?? 0) < 140) return
        this.radZuletzt = performance.now()
        return this.wechslePfeil(undefined, e.deltaY < 0 ? -1 : 1, true)
      }
      const grenze = BAUARTEN[AUSRUESTUNG[this.stand.bogen].bauart].zoom
      this.zoom = clamp(this.zoom * (e.deltaY < 0 ? 1.18 : 1 / 1.18), 1, grenze)
    }, { passive: false })
    an(window, 'mousemove', (e) => {
      if (this.zustand !== 'laeuft') return
      // Mit dem Zoom wird auch die Maus feiner.
      const k = this.spieler.zielen > 0.5 ? (0.0012 * this.kamera.fov) / 46 : 0.0022
      this.gier -= e.movementX * k
      this.nick = clamp(this.nick - e.movementY * k, -1.2, 1)
    })
    an(document, 'pointerlockchange', () => {
      // Esc gibt die Maus frei und öffnet so die Pause, aber nicht direkt nach dem Überspringen eines Films mit Esc.
      if (!document.pointerLockElement && !this.#geradeUebersprungen()) this.pausiere()
    })
  }

  /** Grafik aus den Optionen übernehmen und speichern. */
  /** Helligkeit aus den Optionen, -5 bis +5. */
  stelleHelligkeit(n) {
    speichereHelligkeit(n)
    this.renderer.toneMappingExposure = belichtung(n)
  }

  stelleGrafik(grafik) {
    this.grafik = grafik
    speichereGrafik(grafik)
    this.#groesse()
    setzeSchatten(this.renderer, this.welt.szene, grafik.schatten)
  }

  #groesse() {
    const { clientWidth: b, clientHeight: h } = this.container
    if (!b || !h) return
    this.renderer.setPixelRatio(pixeldichte(this.grafik.aufloesung, b, h))
    this.renderer.setSize(b, h)
    this.nachbild?.setSize(b, h)
    this.kamera.aspect = b / h
    this.kamera.updateProjectionMatrix()
  }

  #bild() {
    const jetzt = performance.now()
    // VSYNC an: höchstens 60 Bilder pro Sekunde. Das Ziel rückt in festen Schritten vor, damit es auch bei 144 Hz im Schnitt 60 sind.
    if (leseVsync()) {
      const takt = 1000 / 60
      if (this.naechstesBild && jetzt < this.naechstesBild - 2) return
      this.naechstesBild = !this.naechstesBild || this.naechstesBild < jetzt - takt ? jetzt + takt : this.naechstesBild + takt
    } else this.naechstesBild = 0
    this.gezeichnet = (this.gezeichnet ?? 0) + 1
    let dt = Math.min((jetzt - this.uhr) / 1000, 0.05)
    // Im Pausenmenü läuft die Spielzeit weiter, in echter Zeit (höchstens eine Sekunde je Bild, falls der Tab im Hintergrund lag).
    if (PAUSE_ZUSTAENDE.has(this.zustand)) this.stand.pausenzeit = (this.stand.pausenzeit ?? 0) + Math.min((jetzt - this.uhr) / 1000, 1)
    if (this.gebremst > 0) {
      this.gebremst -= dt
      dt *= 0.2
    }
    this.uhr = jetzt
    if (this.zustand === 'laeuft' || this.zustand === 'tot') this.#schritt(dt)
    else if (this.zustand === 'film') {
      this.zeit += dt
      this.film.update(dt)
      this.#spielerZeichnen(dt)
      this.#klang()
    }
    const hoch = this.renderer.domElement.height
    this.himmelslauf.vorher()
    this.welt.update(this.zeit, this.ort, hoch)
    this.himmelslauf.nachher(dt, this.zustand === 'laeuft')
    this.quests.bild(hoch)
    this.truhen.bild(dt, this.kamera)
    // Fallen: die Welt meldet, ob Lorian gerade getroffen wird.
    const gefahr = this.zustand === 'laeuft' && this.welt.gefahr?.(this.spieler.pos, this.zeit)
    if (gefahr) {
      if (gefahr.ton) this.ton.spiele(gefahr.ton)
      if (gefahr.schaden) this.verletze(gefahr.schaden, gefahr.von)
      if (gefahr.text) this.nachricht(gefahr.text)
    }
    if (this.welt.donner && this.welt.donner <= this.zeit) {
      this.welt.donner = 0
      this.ton.spiele('donner', 0.5 + Math.random() * 0.5)
      this.himmelslauf.grollt = this.zeit + 2.5 // Solange der Donner rollt, hört niemand etwas
    }
    this.#melde()
    if (this.grafik.effekte === 'aus') this.renderer.render(this.welt.szene, this.kamera)
    else this.nachbild.render(this.zeit)
  }

  /** Der Ort, um den herum die Welt gezeichnet wird: Lorian, im Film die Kamera. */
  get ort() {
    if (!this.film || this.zustand !== 'film') return this.spieler.pos
    const { x, y, z } = this.kamera.position
    return new THREE.Vector3(x, Math.min(y, this.welt.hoehe(x, z, y)), z)
  }

  /** Umgebungsgeräusche und Musik. */
  #klang() {
    const p = this.ort
    let feuer = Infinity
    for (const f of this.welt.feuer.quellen) feuer = Math.min(feuer, Math.hypot(f.x - p.x, f.z - p.z))
    const { himmelslauf: h } = this
    this.ton.umgebung(this.zeit, clamp(1 - feuer / 22, 0, 1), this.welt.rauschen?.(p.x, p.z) ?? 0, {
      regen: h.rauschen, nacht: h.nacht, natur: [0, 1, 2, 3, 5, 9].includes(this.kap.KAPITEL.nummer) ? 1 : 0.3, innen: h.dach ? 1 : 0, wind: h.wert.wind,
    })
    if (this.zustand === 'film') this.ton.stimmung(this.film?.einstellungen[this.film.nr]?.musik ?? 'ruhig', this.kap.KAPITEL.nummer)
    else {
      if (this.imKampf) this.kampfBis = this.zeit + 4
      const boss = this.gegner.some((g) => g.werte.boss && g.lebt && g.zustand === 'kampf')
      this.ton.stimmung(boss ? 'boss' : this.kampfBis > this.zeit ? 'kampf' : this.gegner.some((g) => g.lebt && g.entdeckt > 0.3) ? 'wachsam' : 'ruhig', this.kap.KAPITEL.nummer)
    }
  }


  /** Meldet neue Tageszeiten, Wetterumschwünge, den Wachwechsel und die Nachtwache. */
  #himmelsMeldungen() {
    const h = this.himmelslauf
    if (this.zustand !== 'laeuft') return
    const streifen = this.gegner.filter((g) => g.lebt && !g.wartet && g.weg.length > 1 && !g.fest && g.zustand === 'ruhig')
    if (this.letzteTageszeit && h.tageszeit !== this.letzteTageszeit) this.nachricht(TAGESZEIT_MELDUNG[h.tageszeit])
    this.letzteTageszeit = h.tageszeit
    if (this.letztesWetter && h.lage !== this.letztesWetter) {
      const m = WETTER_MELDUNG[h.lage]
      this.nachricht(Array.isArray(m) ? m[h.nacht > 0.5 ? 1 : 0] : m)
    }
    this.letztesWetter = h.lage
    const wechselt = streifen.some((g) => g.wechseltWache)
    if (wechselt && !this.wachwechselGemeldet) this.nachricht('Wachwechsel! Die Streifen stehen still und sind abgelenkt')
    this.wachwechselGemeldet = h.wachwechsel && (this.wachwechselGemeldet || wechselt)
    if (this.nachtwache !== undefined && h.nachtwache !== this.nachtwache && streifen.some((g) => g.weg.length > 2)) {
      this.nachricht(h.nachtwache ? 'Nachtwache: Streifen laufen andersherum und langsamer' : 'Tagwache: Die Streifen gehen ihre gewohnten Runden')
    }
    this.nachtwache = h.nachtwache
  }
  #schritt(dt) {
    this.zeit += dt
    this.stand.spielzeit += dt
    this.stand.gesamtzeit += dt
    if (this.zeit > (this.naechsteSicherung ??= this.zeit + SICHERN_ALLE) && this.spieler.amBoden && !this.imKampf) {
      this.naechsteSicherung = this.zeit + SICHERN_ALLE
      this.speichere()
    }
    this.zerbrechlich.update(dt)
    this.treffer = Math.max(0, this.treffer - dt)
    this.blutung = Math.max(0, (this.blutung ?? 0) - dt)
    this.#erhole(dt)
    if (this.ausgeruht && !istAusgeruht(this.stand)) {
      this.ausgeruht = false
      this.bonus = gesamtwirkung(this.stand)
      this.stand.leben = Math.min(this.stand.leben, this.maxLeben)
      this.nachricht('Die Erholung aus dem Versteck lässt nach')
    }
    if (this.meldungen.some((m) => m.bis < this.zeit)) this.meldungen = this.meldungen.filter((m) => m.bis >= this.zeit)
    if (this.ortMeldung?.bis < this.zeit) this.ortMeldung = null

    const [altX, altZ] = [this.spieler.pos.x, this.spieler.pos.z]
    this.#spielerBewegen(dt)
    const weg = Math.hypot(this.spieler.pos.x - altX, this.spieler.pos.z - altZ)
    if (weg < 1.5 && this.zustand === 'laeuft') this.zaehle('weg', weg)
    if (this.himmelslauf.nacht > 0.5 && this.zustand === 'laeuft') this.zaehle('nacht', dt / 75)
    this.#himmelsMeldungen()
    if ((this.stand.muenzen ?? 0) > (this.stand.zaehler.besitz ?? 0)) this.zaehle('besitz', this.stand.muenzen, true)
    this.schleichen.update(dt)
    this.gegner.forEach((g) => g.update(dt))
    this.truppen.update(dt)
    this.tiere.forEach((t) => t.update(dt))
    this.#tiereKehrenZurueck(dt)
    this.#fallen(dt)
    this.bewohner.forEach((b) => b.update(dt))
    this.alltag.update(dt)
    this.freunde.forEach((f) => f.update(dt))
    this.quests.update(dt)
    this.#ereignisse()
    this.#leute()
    this.#aufsehen(dt)
    this.#angeln()
    this.pfeile.update(dt)
    this.wirkungen.update(dt)
    this.#umsehen()
    this.#lausche(dt)
    this.#kamera(dt)
    this.#spielerZeichnen(dt)

    this.#verfolgeSpur(dt)
    this.#klang()
  }

  /**
   * Kampfereignisse: beginnen nach dem Punkt nach, wenn Lorian näher als r an x, z ist. Dann treten die Gegner mit
   * erscheint 'id:an' auf. Sind alle in gegner besiegt, ist das Ereignis erledigt.
   * schalterAn, schalterFertig: was die Welt zu Beginn und am Ende schaltet, zum Beispiel ein Gitter.
   */
  #ereignisse() {
    const { erledigt, gezeigt } = this.stand
    const { x, y, z } = this.spieler.pos
    for (const e of this.kap.EREIGNISSE ?? []) {
      if (erledigt.has(e.id) || (e.nach && !erledigt.has(e.nach))) continue
      if (e.oben && y < -1.5) continue // beginnt nur über der Erde
      if (!erledigt.has(`${e.id}:an`)) {
        if (e.r && Math.hypot(e.x - x, e.z - z) > e.r) continue
        erledigt.add(`${e.id}:an`)
        this.nachricht(e.text)
        if (!e.still) this.ton.spiele('horn')
        for (const g of this.gegner) if (g.erscheint === `${e.id}:an`) g.tritt()
        if (e.schalterAn) this.welt.schalte?.(e.schalterAn, false)
        if (e.film) this.zeigeFilm(e.film)
        this.speichere()
      } else if (e.gegner.every((id) => erledigt.has(id))) {
        const vorher = this.aufgaben()
        erledigt.add(e.id)
        e.zeigt?.forEach((id) => gezeigt.add(id))
        if (e.fertig) this.nachricht(e.fertig)
        if (e.gibt) this.sammle(e.gibt)
        if (e.schalterFertig) {
          this.welt.schalte?.(e.schalterFertig, false)
          this.ton.spiele('kette')
        }
        this.#fortschritt(vorher)
      }
    }
  }

  /** Fällt Lorian den duldenden Wachen auf? */
  #aufsehen(dt) {
    const sp = this.spieler
    const { SPERRGEBIETE = [], BOTE } = this.kap
    const { erledigt } = this.stand
    this.bote = Boolean(BOTE && erledigt.has(BOTE.von) && !erledigt.has(BOTE.bis))
    this.gesucht = this.gegner.some((g) => g.duldet && g.lebt && g.zustand === 'kampf') ? 20 : Math.max(0, this.gesucht - dt)
    this.frevel = Math.max(0, this.frevel - dt)
    // Ein Sperrgebiet ist ein Kreis (x, z, r) oder ein Rechteck (x0, x1, z0, z1) über der Erde.
    const { x, y, z } = sp.pos
    // ausser: Punkt, nach dem das Gebiet erlaubt ist, zum Beispiel eine Verkleidung.
    this.verboten = !this.stand.fertig && SPERRGEBIETE.some((b) => !(b.ausser && erledigt.has(b.ausser)) && (b.r ? Math.hypot(b.x - x, b.z - z) < b.r : y > -2 && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1))
    // Nach diesem Punkt ist Lorian im ganzen Kapitel ein Gejagter.
    this.jagd = !this.stand.fertig && erledigt.has(this.kap.KAPITEL.jagdNach)
    this.auffaellig = !this.quests.erlaubt && (this.jagd || this.gesucht > 0 || this.verboten || this.frevel > 0 || sp.zielen > 0.3 || (sp.schlag >= 0 && !sp.wirft) || Boolean(this.schleichen.traegt) || sp.gezogen > 0)
  }

  /** Leute an festen Plätzen: arbeiten, atmen und schauen Lorian an. */
  #leute() {
    const sp = this.spieler
    for (const p of this.punkte) {
      if (!p.figur) continue
      const { figur } = p.figur
      const d = Math.hypot(figur.position.x - sp.pos.x, figur.position.z - sp.pos.z)
      const da = (!p.kommt || this.stand.erledigt.has(p.kommt)) && !(p.geht && this.stand.erledigt.has(p.geht === true ? p.id : p.geht))
      figur.visible = d < 60 && da
      if (d > 45 || !(p.wach || this.stand.erledigt.has(p.id))) continue
      let schlag
      if (p.tut === 'haemmern' && d > 3.5) {
        const f = (this.zeit * 0.75) % 1.4
        schlag = f < 1 ? f : -1
        if (f >= 0.52 && (p.hammer ?? 0) < 0.52) this.ton.spiele('amboss', Math.max(0, 1 - d / 30))
        p.hammer = f
      } else if (d < 4.5) {
        figur.rotation.y += winkelDiff(blickZu(figur.position, sp.pos) - Math.PI / 2, figur.rotation.y) * 0.08
      }
      p.figur.bewege({ t: this.zeit + p.x, schlag })
    }
  }

  // ---------- Angeln ----------
  #angeln() {
    const a = this.angel
    if (!a) return
    if (this.spieler.pos.distanceTo(a.p.pos) > 3.2) {
      this.angel = null
      return
    }
    if (this.zeit > a.biss && !a.gemeldet) {
      a.gemeldet = true
      this.ton.spiele('platsch', 1.4)
      this.nachricht('Es zappelt an der Leine!')
    }
    if (this.zeit > a.biss + 1.5) {
      this.angel = null
      this.nachricht('Der Fisch ist entkommen')
    }
  }

  #angelText() {
    if (!this.angel) return 'Angel auswerfen'
    return this.zeit > this.angel.biss ? 'Fisch einholen' : 'Angel einholen'
  }

  #angle(p) {
    const a = this.angel
    if (!a) {
      this.angel = { p, biss: this.zeit + 4 + Math.random() * 6 }
      this.ton.spiele('platsch', 0.6)
      return this.nachricht('Die Leine ist ausgeworfen')
    }
    this.angel = null
    if (this.zeit > a.biss) {
      this.sammle(this.reicher({ fische: 1 }))
      this.zaehle('fische')
    } else this.nachricht('Nichts hat angebissen')
  }

  // ---------- Handel ----------
  #oeffneLaden(p) {
    this.handel = { punkt: p, laden: p.eigenerLaden ?? LAEDEN[p.laden] ?? { werkbank: true, waren: [], ankauf: {} } }
    this.zustand = 'handel'
    this.tasten.clear()
    this.schussWunsch = this.linksAbzug = this.rechtsGedrueckt = this.mitteGedrueckt = false
    if (document.pointerLockElement) document.exitPointerLock()
  }

  schliesseLaden() {
    if (this.zustand !== 'handel') return
    this.handel = null
    this.zustand = 'laeuft'
    this.#fangeMaus()
    this.speichere()
  }

  /** Was eine Ware Lorian kostet, mit dem Rabatt aus abgeschlossenen Quests. */
  preis(ware) {
    return Math.max(1, Math.round(ware.preis * (1 - (this.stand.rabatt ?? 0) / 100)))
  }

  kaufe(ware) {
    const s = this.stand
    const preis = this.preis(ware)
    if (s.muenzen < preis || (ware.stueck && s.ausruestung.includes(ware.stueck))) return
    if (ware.gibt && Object.keys(ware.gibt).some((k) => s[k] >= this.#grenze(k))) return this.nachricht(`${VORRAT[Object.keys(ware.gibt)[0]][1]}: voll`)
    if (ware.leben && s.leben >= this.maxLeben) return this.nachricht('Du bist bei voller Kraft')
    const vorher = this.aufgaben()
    s.muenzen -= preis
    this.zaehle('ausgeben', preis)
    if (ware.stueck) this.sammle({ ausruestung: ware.stueck })
    if (ware.gibt) this.sammle(ware.gibt, true)
    this.zaehle('kaufen')
    if (ware.leben) {
      s.leben = this.maxLeben
      this.nachricht('Satt und ausgeruht')
    }
    this.ton.spiele('fund')
    this.#fortschritt(vorher)
  }

  verkaufe(art) {
    const s = this.stand
    const preis = this.handel?.laden.ankauf[art]
    if (!preis || s[art] < 1) return
    s[art]--
    s.muenzen += preis
    this.ton.spiele('fund', 0.6)
    this.zaehle('verkaufen')
    this.zaehle('muenzen', preis)
    this.zaehle('besitz', s.muenzen, true)
  }

  /** Was Lorian gerade trägt: Bogen, Klinge, Rüstung, Umhang und Stiefel. */
  angelegt() {
    const s = this.stand
    return { bogen: s.bogen, klinge: s.klinge, ...angelegtAus(s.ausruestung, s.angelegt) }
  }

  istAngelegt(id) {
    return Object.values(this.angelegt()).includes(id)
  }

  /** Was der offene Laden für ein Stück zahlt, oder null. */
  rueckkaufPreis(id) {
    const laden = this.handel?.laden
    if (!laden?.nimmt?.includes(fachVon(id)) || !this.stand.ausruestung.includes(id) || this.istAngelegt(id)) return null
    return rueckkauf(id)
  }

  verkaufeStueck(id) {
    const preis = this.rueckkaufPreis(id)
    if (!preis) return
    const s = this.stand
    s.ausruestung = s.ausruestung.filter((k) => k !== id)
    s.muenzen += preis
    this.bonus = gesamtwirkung(s)
    this.ton.spiele('fund', 0.6)
    this.zaehle('verkaufen')
    this.zaehle('muenzen', preis)
    this.zaehle('besitz', s.muenzen, true)
    this.nachricht(`${AUSRUESTUNG[id].name} verkauft: +${preis} Münzen`)
  }

  /** Legt ein Stück aus dem Inventar an. */
  legeAn(id) {
    const s = this.stand
    const { art } = AUSRUESTUNG[id] ?? {}
    if (art === 'bogen') return this.wechsleBogen(id)
    if (art === 'schwert') return this.wechsleKlinge(id)
    if (!PLAETZE[art] || !s.ausruestung.includes(id)) return
    s.angelegt = { ...s.angelegt, [art]: id }
    this.bonus = gesamtwirkung(s)
    this.ton.spiele('nocke')
  }

  /** K: etwas essen. Ohne Wahl das Kleinste, das reicht, sonst das Nahrhafteste. */
  iss(art) {
    const s = this.stand
    const da = Object.keys(NAHRUNG).filter((k) => s[k] > 0).sort((a, b) => NAHRUNG[a] - NAHRUNG[b])
    if (!da.length) return this.nachricht('Nichts zu essen dabei')
    const fehlt = this.maxLeben - s.leben
    if (fehlt < 1) return this.nachricht('Du bist satt und bei voller Kraft')
    art ??= da.find((k) => NAHRUNG[k] >= fehlt) ?? da.at(-1)
    if (!s[art]) return
    s[art]--
    const vorher = s.leben
    s.leben = Math.min(this.maxLeben, s.leben + NAHRUNG[art])
    this.ton.spiele('fund', 0.5)
    this.zaehle('essen')
    this.nachricht(`${VORRAT[art][0]} gegessen: +${Math.round(s.leben - vorher)} Lebensenergie`)
  }

  /** Aus dem Inventar benutzen: Heilkraut, Trank oder Nahrung. */
  benutze(art) {
    if (art === 'kraeuter') this.#heile()
    else if (art === 'traenke') this.#trinke()
    else if (art === 'nebeltraenke') this.#verhuelle()
    else if (NAHRUNG[art]) this.iss(art)
    this.#melde()
  }

  /** Gesammelte Schlüssel, Briefe und Ähnliches, die noch zu einer offenen Aufgabe gehören. */
  questsachen() {
    const { erledigt } = this.stand
    const fertig = new Set(this.aufgaben().filter((a) => a.fertig).map((a) => a.id))
    return this.kap.PUNKTE.filter((p) => QUESTSACHEN.includes(p.sammel) && erledigt.has(p.id))
      .filter((p) => (p.aufgabe ? !fertig.has(p.aufgabe) : !p.zeigt || p.zeigt.some((z) => !erledigt.has(z))))
      .map((p) => ({ id: p.id, art: p.sammel, name: p.wer ?? p.aktion.replace(/ (nehmen|lesen|aufheben|pflücken|an dich nehmen|einstecken|abreißen)$/, '') }))
  }

  /** L: eine Falle vor Lorian auf den Boden legen. */
  #legeFalle() {
    const s = this.stand
    const sp = this.spieler
    if ((s.fallen ?? 0) - this.gelegt.length < 1) return this.nachricht(s.fallen ? 'Alle Fallen liegen schon aus. Mit E kannst du eine aufheben' : 'Keine Fallen dabei: am Lagerfeuer aus Holz und Seil bauen')
    if (this.gelegt.filter((f) => f.scharf).length >= FALLE.hoechstens) return this.nachricht(`Höchstens ${FALLE.hoechstens} Fallen zugleich`)
    const x = sp.pos.x - Math.sin(sp.blick) * 1.3
    const z = sp.pos.z - Math.cos(sp.blick) * 1.3
    const y = this.welt.hoehe(x, z, sp.pos.y)
    const nass = (this.welt.wasserTiefe?.(x, z) ?? 0) > 0.15
    if (!sp.amBoden || sp.klettert || nass || Math.abs(y - sp.pos.y) > 0.6 || this.welt.kollision.trifft(x, y + 0.3, z)) return this.nachricht('Hier hält keine Falle')
    const bild = falleBild()
    bild.position.set(x, y, z)
    bild.rotation.y = sp.blick
    this.welt.szene.add(bild)
    this.gelegt.push({ pos: new THREE.Vector3(x, y, z), bild, scharf: true })
    this.ton.spiele('nocke')
    this.nachricht('Falle ausgelegt. Wer hineintritt, sitzt fest')
  }

  #hebeFalle(f) {
    this.welt.szene.remove(f.bild)
    this.gelegt.splice(this.gelegt.indexOf(f), 1)
    this.ton.spiele('nocke')
  }

  /** Schnappt eine Falle zu, wenn ein Gegner oder Tier hineintritt. Zugeschnappte bleiben eine Weile liegen. */
  #fallen(dt) {
    for (const f of [...this.gelegt]) {
      const [links, rechts] = f.bild.userData.backen
      if (!f.scharf) {
        f.zu -= dt
        links.rotation.x = damp(links.rotation.x, -1.35, 18, dt)
        rechts.rotation.x = damp(rechts.rotation.x, 1.35, 18, dt)
        if (f.zu < 0) {
          this.welt.szene.remove(f.bild)
          this.gelegt.splice(this.gelegt.indexOf(f), 1)
        }
        continue
      }
      const opfer = [...this.gegner, ...this.tiere].find((g) => g.lebt && !g.werte.zahm && !g.freund && Math.abs(g.pos.y - f.pos.y) < 1 && Math.hypot(g.pos.x - f.pos.x, g.pos.z - f.pos.z) < 0.6 + (g.werte.dick ?? 0.3) * 0.5)
      if (!opfer) continue
      f.scharf = false
      f.zu = 20
      this.stand.fallen--
      this.zaehle('fallen')
      this.ton.spiele('treffer', Math.max(0.2, 1 - opfer.pos.distanceTo(this.spieler.pos) / 40))
      if (this.tiere.includes(opfer)) {
        opfer.gefangenBis = this.zeit + FALLE.halten
        opfer.leide(FALLE.schaden)
      } else {
        opfer.leide(FALLE.schaden, { von: f.pos })
        if (opfer.lebt && !opfer.werte.boss) this.wirkungen.gib(opfer, 'fessel')
      }
      if (opfer.pos.distanceTo(this.spieler.pos) < 60) this.nachricht(`Eine Falle schnappt zu: ${opfer.werte.name ?? 'Soldat'}`)
    }
  }

  /** Beim Schmied: Bogen, Klinge oder Rüstung in vier Stufen verbessern. Die letzte braucht Sternenerz. */
  verbesserung(v) {
    const rang = this.stand.verbessert[v.id] ?? 0
    if (rang >= VERBESSERUNG_MAX) return { rang, fertig: true }
    const preis = { ...verbesserungsPreis(rang, v) }
    // Die Schmiedeecke im Versteck spart Münzen.
    const nachlass = this.handel?.laden.versteck ? [0, 0.2, 0.35][ausbauStufe(this.stand, 'schmiede')] : 0
    preis.muenzen = Math.round(preis.muenzen * (1 - nachlass))
    return { rang, preis, moeglich: this.stand.muenzen >= preis.muenzen && this.stand[preis.art] >= preis.material }
  }

  verbessere(id) {
    const v = VERBESSERUNGEN.find((q) => q.id === id)
    const { rang, preis, moeglich } = this.verbesserung(v)
    if (!moeglich) return
    const s = this.stand
    s.muenzen -= preis.muenzen
    this.zaehle('ausgeben', preis.muenzen)
    s[preis.art] -= preis.material
    s.verbessert = { ...s.verbessert, [id]: rang + 1 }
    this.bonus = gesamtwirkung(s)
    this.ton.spiele('amboss')
    this.zaehle('schmied')
    this.#melde()
  }

  // ---------- Erfahrung ----------
  erfahre(ep) {
    const s = this.stand
    const vorher = stufeVon(s.ep)
    s.ep += ep
    this.zaehle('ep', s.ep, true)
    const jetzt = stufeVon(s.ep)
    if (jetzt === vorher) return
    this.zaehle('stufe', jetzt, true)
    this.aufstieg = { stufe: jetzt, hoechst: jetzt >= MAX_STUFE, bis: this.zeit + 4.5, nr: (this.aufstieg?.nr ?? 0) + 1 }
    const neu = new Set()
    for (let n = vorher + 1; n <= jetzt; n++) neuAb(n, s.talente).forEach((t) => neu.add(t.name))
    this.nachricht(`${jetzt >= MAX_STUFE ? 'Höchststufe' : 'Stufe'} ${jetzt} erreicht: ${(jetzt - vorher) * PUNKTE_JE_STUFE} Fähigkeitspunkte (Taste I)`)
    if (neu.size) this.nachricht(`Neu lernbar: ${[...neu].join(', ')}`)
    this.ton.spiele('stufe')
  }

  /** Zählt für eine Herausforderung. Wer das Ziel erreicht, bekommt einmal Erfahrung. setzen: n ist der neue Stand, falls höher. */
  zaehle(id, n = 1, setzen = false) {
    const z = this.stand.zaehler
    const vorher = z[id] ?? 0
    z[id] = setzen ? Math.max(vorher, n) : vorher + n
    for (const h of HERAUSFORDERUNGEN) {
      if (zaehlerVon(h) !== id || vorher >= h.ziel || z[id] < h.ziel) continue
      this.nachricht(`Herausforderung gemeistert: ${h.name} (+${h.ep} Erfahrung)`)
      this.ton.spiele('aufgabe')
      this.erfahre(h.ep)
    }
  }

  /** Wie viele Fähigkeiten jedes Baums gelernt sind. */
  #zaehleBaeume(talente) {
    for (const b of BAEUME) this.zaehle(`baum_${b.id}`, b.faehigkeiten.filter((f) => (talente[f.id] ?? 0) > 0).length, true)
  }

  /** Außerhalb von Kämpfen kehrt etwas Lebensenergie zurück, mit „Schnellere Regeneration“ schneller und mehr. */
  #erhole(dt) {
    const s = this.stand
    if (!this.spieler.lebt || this.zustand !== 'laeuft' || (this.kampfBis ?? 0) > this.zeit || this.zeit < (this.verletztBis ?? 0)) return
    const r = this.bonus.regen
    const grenze = this.maxLeben * Math.min(1, 0.4 + 0.2 * r)
    if (s.leben < grenze) s.leben = Math.min(grenze, s.leben + dt * (0.3 + 0.5 * r))
  }

  /** „Mehr Ressourcen sammeln“: von jedem Material mit etwas Glück eins mehr. */
  reicher(gibt) {
    const r = this.bonus.sammeln
    if (!r || !gibt) return gibt
    const mehr = { ...gibt }
    for (const k of ['holz', 'steine', 'felle', 'kraeuter', 'fische', 'pfeile']) if (mehr[k] > 0 && Math.random() < 0.25 * r) mehr[k]++
    return mehr
  }

  lerne(id) {
    const s = this.stand
    const t = TALENTE.find((q) => q.id === id)
    if (!t || !lernbar(s, t).ok) return
    const rang = s.talente[id] ?? 0
    this.zaehle('raenge')
    if (rang + 1 >= t.raenge) this.zaehle('meister')
    const baeume = new Set(TALENTE.filter((q) => (s.talente[q.id] ?? 0) > 0 || q.id === id).map((q) => q.baum))
    this.zaehle('vielseitig', baeume.size, true)
    this.#zaehleBaeume({ ...s.talente, [id]: rang + 1 })
    s.talente = { ...s.talente, [id]: rang + 1 }
    this.bonus = gesamtwirkung(s)
    if (t.leben) s.leben += t.leben
    this.ton.spiele('upgrade')
    this.speichere()
    this.#melde()
  }

  /** Zeigt die Fährte zum nächsten Hinweis. Wer lange sucht, bekommt ihn auf den Kompass. */
  #verfolgeSpur(dt) {
    if (!this.spur) return
    const { ids } = this.kap.SPUR
    const naechste = ids.findIndex((id) => !this.stand.erledigt.has(id))
    this.spur.update(naechste, this.spieler.pos, this.spieler.ducken > 0.5, this.zeit)
    if (naechste !== this.spurNummer) {
      this.spurNummer = naechste
      this.spurZeit = 0
    }
    this.spurZeit += dt
    if (naechste < 0 || this.spurZeit < SPUR_GEDULD || this.stand.gezeigt.has(ids[naechste])) return
    this.stand.gezeigt.add(ids[naechste])
    this.nachricht('Der Kompass zeigt, wohin die Spur führt')
  }

  // ---------- Lorian ----------
  #spielerBewegen(dt) {
    const sp = this.spieler
    const { welt, tasten: t } = this
    sp.schutz = Math.max(0, sp.schutz - dt)
    sp.gezogen = Math.max(0, sp.gezogen - dt)
    if (!sp.lebt) {
      sp.fall = Math.min(1, sp.fall + dt * 1.6)
      sp.tempo = 0
      return
    }
    if (sp.klettert) return this.#klettern(dt)
    if (sp.versteck) {
      sp.tempo = 0
      sp.ducken = damp(sp.ducken, 1, 9, dt)
      sp.versteckt = true
      return
    }
    if (this.nahkampf.sprung) return this.nahkampf.update(dt)
    const vor = (t.has('KeyW') || t.has('ArrowUp') ? 1 : 0) - (t.has('KeyS') || t.has('ArrowDown') ? 1 : 0)
    const seit = (t.has('KeyD') || t.has('ArrowRight') ? 1 : 0) - (t.has('KeyA') || t.has('ArrowLeft') ? 1 : 0)
    const zielt = this.rechtsGedrueckt && sp.ausweichen <= 0 && sp.schlag < 0
    const { deckt, benommen } = this.nahkampf
    // Rennen kostet Ausdauer. Ist sie leer, geht Lorian, bis wieder ein Viertel da ist.
    const nk = this.nahkampf
    if (nk.ausdauer >= nk.voll * SPRINT_WIEDER) this.ausserAtem = false
    const rennt = t.has('ShiftLeft') && vor > 0 && !zielt && !deckt && benommen <= 0 && !this.schleichen.traegt && !this.ausserAtem
    if (rennt) {
      nk.ausdauer = Math.max(0, nk.ausdauer - SPRINT_KOSTEN * dt)
      nk.ruhe = Math.max(nk.ruhe, 0.5)
      if (nk.ausdauer === 0) {
        this.ausserAtem = true
        this.nachricht('Außer Atem')
      }
    }
    // Strg gehalten: schleichen, solange die Taste unten ist. C schaltet dauerhaft um.
    const strg = t.has('ControlLeft') || t.has('ControlRight')
    if (strg && !rennt && !this.geduckt) {
      this.geduckt = true
      this.strgDuckt = true
    } else if (!strg && this.strgDuckt) {
      this.geduckt = false
      this.strgDuckt = false
    }
    if (rennt) this.geduckt = false
    sp.ducken = damp(sp.ducken, this.geduckt ? 1 : 0, 9, dt)
    sp.zielen = damp(sp.zielen, zielt ? 1 : 0, 11, dt)

    const l = Math.hypot(vor, seit) || 1
    const sin = Math.sin(this.gier)
    const cos = Math.cos(this.gier)
    let soll = vor || seit ? (this.geduckt ? 2 : zielt ? 2.1 : rennt ? 7 : 4.2) : 0
    if (sp.schlag >= 0) soll *= 0.45
    if (this.schleichen.traegt) soll = Math.min(soll, 1.7)
    if (deckt) soll = Math.min(soll, 2.1)
    if (benommen > 0) soll *= 0.25
    sp.wehr = damp(sp.wehr, sp.gezogen > 0 && !zielt ? 1 : 0, 9, dt)
    sp.deckung = damp(sp.deckung, deckt ? 1 : 0, 22, dt)
    const nass = sp.amBoden !== false && (welt.wasserTiefe?.(sp.pos.x, sp.pos.z) ?? 0) > 0.15
    if (nass) soll *= 0.62
    let wx = ((-sin * vor + cos * seit) / l) * soll
    let wz = ((-cos * vor - sin * seit) / l) * soll
    if (sp.ausweichen > 0) {
      sp.ausweichen -= dt
      wx = sp.wurf.x * 10
      wz = sp.wurf.z * 10
    }
    sp.v.x = damp(sp.v.x, wx, sp.amBoden === false ? 3 : 12, dt)
    sp.v.z = damp(sp.v.z, wz, sp.amBoden === false ? 3 : 12, dt)
    sp.v.y -= 15 * dt
    const [vorherX, vorherY, vorherZ] = [sp.pos.x, sp.pos.y, sp.pos.z]
    sp.pos.addScaledVector(sp.v, dt)
    const rand = Math.hypot(sp.pos.x, sp.pos.z)
    if (rand > welt.radius - 4) {
      sp.pos.x *= (welt.radius - 4) / rand
      sp.pos.z *= (welt.radius - 4) / rand
    }
    welt.kollision.schiebe(sp.pos, 0.34)
    let boden = welt.hoehe(sp.pos.x, sp.pos.z, sp.pos.y)
    // Eine Felswand kommt man nicht hinauf.
    const steig = boden - vorherY
    if (welt.steil && steig > 0.04 && steig > Math.hypot(sp.pos.x - vorherX, sp.pos.z - vorherZ) * 1.25) {
      sp.pos.x = vorherX
      sp.pos.z = vorherZ
      boden = welt.hoehe(sp.pos.x, sp.pos.z, sp.pos.y)
    }
    sp.amBoden = sp.pos.y <= boden + (sp.v.y <= 0 ? 0.12 : 0)
    if (sp.amBoden) {
      if (sp.v.y < -5 && !this.geduckt) this.mache(7)
      if (sp.v.y < -13 && !sp.klettert) {
        this.verletze((-sp.v.y - 13) * 9, sp.pos.clone().sub(sp.v))
        this.nachricht('Harter Aufprall')
      }
      sp.pos.y = boden
      sp.v.y = Math.max(0, sp.v.y)
    }
    sp.luft = damp(sp.luft, sp.amBoden ? 0 : 1, 12, dt)
    sp.tempo = Math.hypot(sp.v.x, sp.v.z)

    const alt = Math.floor(sp.phase / Math.PI)
    sp.phase += sp.tempo * dt * (sp.tempo > 5 ? 1.45 : sp.tempo > 3 ? 1.9 : 2.5)
    if (sp.amBoden && sp.tempo > 0.6 && Math.floor(sp.phase / Math.PI) !== alt) {
      this.ton.spiele(nass ? 'platsch' : 'schritt', this.geduckt ? 0.25 : sp.tempo > 5 ? 1.3 : 0.8, 'schritte')
      // Rennen hört man weit, Gehen nur dicht daneben, Schleichen gar nicht.
      if (!this.geduckt) this.mache((sp.tempo > 5 || nass ? 10 : 4.2) * this.bonus.schritte, true)
    }
    // Blickrichtung der Figur
    const wohin = sp.zielen > 0.3 || sp.schlag >= 0 || deckt ? this.gier : sp.tempo > 0.5 ? Math.atan2(-sp.v.x, -sp.v.z) : sp.blick
    sp.blick += winkelDiff(wohin, sp.blick) * Math.min(1, dt * (zielt || deckt ? 18 : 11))
    sp.versteckt = sp.ducken > 0.6 && welt.verstecke.some((v) => !v.heu && Math.hypot(v.x - sp.pos.x, v.z - sp.pos.z) < v.r + 0.2)

    this.#bogen(dt, zielt)

    this.nahkampf.update(dt)
  }

  #klettere(leiter, hoch) {
    const sp = this.spieler
    sp.klettert = { leiter, hoch, f: 0, von: sp.pos.clone() }
    sp.zug = sp.zielen = 0
    this.geduckt = false
  }

  #klettern(dt) {
    const sp = this.spieler
    const { leiter: l, hoch, von } = sp.klettert
    const f = (sp.klettert.f = Math.min(1, sp.klettert.f + dt / (0.5 + (l.y1 - l.y0) / 3.4)))
    const ziel = hoch ? l.oben : l.unten
    // Erst an der Außenseite hinauf, dann auf die Plattform; abwärts umgekehrt.
    const steigt = hoch ? smoothstep(f, 0.08, 0.84) : smoothstep(f, 0.16, 0.92)
    const seit = hoch ? smoothstep(f, 0.8, 1) : smoothstep(f, 0, 0.2)
    const rand = hoch ? clamp(f / 0.08, 0, 1) : 1
    sp.pos.x = lerp(lerp(von.x, hoch ? l.unten.x : von.x, rand), ziel.x, seit)
    sp.pos.z = lerp(lerp(von.z, hoch ? l.unten.z : von.z, rand), ziel.z, seit)
    sp.pos.y = lerp(hoch ? l.y0 : l.y1, hoch ? l.y1 : l.y0, steigt)
    sp.blick = blickZu(l.unten, l.oben)
    sp.phase += dt * 6
    sp.tempo = 0
    sp.luft = 0.25 + 0.25 * Math.sin(sp.phase)
    sp.v.set(0, 0, 0)
    if (f >= 1) sp.klettert = null
  }

  zielRichtung() {
    const [gier, nick] = [this.gier + this.schwank.x, this.nick + this.schwank.y]
    return new THREE.Vector3(-Math.sin(gier) * Math.cos(nick), Math.sin(nick), -Math.cos(gier) * Math.cos(nick))
  }

  /** Rechte Maustaste: Bogen anlegen. Linke halten: die Sehne zieht sich langsam immer weiter aus, loslassen schießt. Danach muss der nächste Pfeil auf die Sehne (R). */
  #bogen(dt, zielt) {
    const sp = this.spieler
    const s = this.stand
    const bereit = zielt && sp.zielen > 0.6

    // Nachlegen: mit R sofort, sonst greift Lorian nach kurzem Zögern selbst in den Köcher.
    if (sp.lege > 0) {
      sp.lege += (dt * Math.sqrt(this.bonus.spannen)) / (this.#armbrust ? GRUND.laden : GRUND.nachlegen)
      if (sp.lege >= 1) {
        sp.lege = 0
        sp.aufgelegt = true
        this.ton.spiele('nocke')
      }
    } else if (!sp.aufgelegt && s[this.munition] > 0) {
      sp.ohnePfeil += dt
      if (sp.ohnePfeil > SELBST_NACHLEGEN) this.#legeNach()
    }

    // Den Bogen spannt nur die gehaltene linke Maustaste; die Armbrust ist schon gespannt und muss nur noch ins Ziel.
    if (bereit && this.linksAbzug && !sp.aufgelegt && sp.lege === 0 && s[this.munition] > 0) this.#legeNach()
    if (bereit && sp.aufgelegt && s[this.munition] > 0 && (this.#armbrust || this.linksAbzug)) {
      if (sp.zug === 0 && !this.#armbrust) this.ton.spiele('spannen')
      sp.zug = Math.min(1, sp.zug + (this.#armbrust ? dt / 0.2 : (dt * this.bonus.spannen) / GRUND.spannzeit))
    } else sp.zug = Math.max(0, sp.zug - dt * 5)
    sp.gespannt = sp.zug >= 1 && !this.#armbrust ? sp.gespannt + dt : 0

    if (this.schussWunsch) {
      if (!zielt) this.schussWunsch = false
      else if (bereit && s[this.munition] === 0) {
        this.schussWunsch = false
        this.nachricht(this.#armbrust ? 'Keine Bolzen mehr. Bogen wechseln: B' : 'Dein Köcher ist leer')
      } else if (bereit && !sp.aufgelegt) {
        this.schussWunsch = false
        this.#legeNach()
      } else if (!this.#armbrust) {
        // Bogen: Der Pfeil fliegt mit der Kraft, die gerade auf der Sehne liegt. Kaum gezogen, bleibt er liegen.
        this.schussWunsch = false
        if (sp.zug >= MIN_ZUG) this.#schuss()
      } else if (sp.zug >= 0.5) {
        // Armbrust: ein zu früher Klick wartet, bis sie im Ziel ist.
        this.schussWunsch = false
        this.#schuss()
      }
    }

    // Der Arm schwankt: im Laufen und bei langem Halten stark, geduckt und mit gutem Bogen kaum.
    const muede = clamp((sp.gespannt - MUEDE) / 4, 0, 1)
    const soll = zielt ? (0.0022 + 0.004 * (1 - sp.zug) + 0.011 * Math.min(1, sp.tempo / 2) + 0.013 * muede) * (1 - 0.45 * sp.ducken) * this.bonus.schwanken : 0
    const w = this.schwank
    w.stark = damp(w.stark, soll, 4, dt)
    w.x = w.stark * (Math.sin(this.zeit * 1.3) + 0.5 * Math.sin(this.zeit * 2.9 + 1) + muede * 0.5 * Math.sin(this.zeit * 17))
    w.y = w.stark * (Math.sin(this.zeit * 1.7 + 2) + 0.4 * Math.sin(this.zeit * 3.7) + muede * 0.5 * Math.sin(this.zeit * 19))
  }

  #legeNach() {
    const sp = this.spieler
    if (sp.aufgelegt || sp.lege > 0 || this.stand[this.munition] < 1) return
    sp.ohnePfeil = 0
    sp.lege = 0.001
  }

  /** Q oder Mausrad: der nächste vorhandene Pfeiltyp, mit richtung -1 der vorige. Mit art: dieser. rad: ohne Meldung bei nur einer Sorte. */
  wechslePfeil(art, richtung = 1, rad = false) {
    const s = this.stand
    if (this.#armbrust) return rad || this.nachricht('Die Armbrust verschießt nur Bolzen. Bogen wechseln: B')
    const da = PFEILARTEN.filter((k) => s[k] > 0)
    const neu = art ?? da[(da.indexOf(s.pfeilart) + richtung + da.length) % da.length]
    if (!neu || !(s[neu] > 0)) return this.nachricht('Dein Köcher ist leer')
    if (neu === s.pfeilart) {
      if (!art && !rad) this.nachricht('Du hast nur noch diese Pfeile')
      return
    }
    s.pfeilart = neu
    this.schussWunsch = false
    Object.assign(this.spieler, { aufgelegt: false, zug: 0, lege: 0 })
    this.#legeNach()
  }

  /** B: der nächste Bogen. Mit id: dieser. */
  wechsleBogen(id) {
    const s = this.stand
    const alle = boegenVon(s)
    const neu = id ?? alle[(alle.indexOf(s.bogen) + 1) % alle.length]
    if (neu === s.bogen || !alle.includes(neu)) return
    // Eine gespannte Armbrust bleibt gespannt, auch wenn Lorian sie wegsteckt.
    if (this.#armbrust) this.geladen = this.spieler.aufgelegt
    s.bogen = neu
    this.bonus = gesamtwirkung(s)
    const { name, bauart } = AUSRUESTUNG[neu]
    this.zoom = Math.min(this.zoom, BAUARTEN[bauart].zoom)
    this.spieler.held.nimm(AUSRUESTUNG[neu])
    this.schussWunsch = false
    Object.assign(this.spieler, { aufgelegt: this.#armbrust && s.bolzen > 0 && (this.geladen ?? true), zug: 0, lege: 0 })
    this.#legeNach()
    this.ton.spiele('nocke')
    this.nachricht(`${name}: ${BAUARTEN[bauart].text}`)
  }

  /** Tab: die nächste Waffe, die Lorian dabeihat, erst Bögen und Armbrust, dann die Nahkampfwaffen. */
  wechsleWaffe() {
    const s = this.stand
    const liste = [...boegenVon(s).map((id) => ['bogen', id]), ...klingenVon(s).map((id) => ['klinge', id])]
    const start = ((this.waffenFolge ?? -1) + 1) % liste.length
    for (let i = 0; i < liste.length; i++) {
      const [art, id] = liste[(start + i) % liste.length]
      if (s[art] === id) continue
      this.waffenFolge = (start + i) % liste.length
      return art === 'bogen' ? this.wechsleBogen(id) : this.wechsleKlinge(id)
    }
    this.nachricht('Keine andere Waffe dabei')
  }

  /** G: die nächste Nahkampfwaffe. Mit id: diese. */
  wechsleKlinge(id, schritt = 1) {
    const s = this.stand
    const alle = klingenVon(s)
    const neu = id ?? alle[(alle.indexOf(s.klinge) + schritt + alle.length) % alle.length]
    if (neu === s.klinge || !alle.includes(neu) || this.spieler.schlag >= 0) return
    s.klinge = neu
    this.bonus = gesamtwirkung(s)
    const { name, bauart } = AUSRUESTUNG[neu]
    this.spieler.held.zieh(neu, AUSRUESTUNG[neu])
    this.ton.spiele('nocke')
    this.nachricht(`${name}: ${KLINGEN[bauart].text}`)
  }

  /** Anfangstempo des Pfeils in m/s bei diesem Zug. */
  #pfeilTempo(zug) {
    return GRUND.tempo * this.bonus.tempo * PFEILE[this.munition].tempo * (0.35 + 0.65 * zug)
  }

  #schuss() {
    const sp = this.spieler
    const s = this.stand
    const dir = this.zielRichtung()
    // Unschuldige im Weg? Dann bleibt der Pfeil auf der Sehne.
    const p = this.kamera.position.clone().addScaledVector(dir, this.kameraWeite + 1)
    for (let weit = 0; weit < 80; weit += 0.4) {
      p.addScaledVector(dir, 0.4)
      if (this.welt.hoehe(p.x, p.z, p.y) > p.y || this.welt.kollision.trifft(p.x, p.y, p.z)) break
      if ([...this.gegner, ...this.tiere].some((g) => g.lebt && g.getroffen(p))) break
      if (this.bewohner.some((b) => b.getroffen(p))) return this.nachricht('Lorian schießt nicht auf Unschuldige')
    }
    // Die Bahn beginnt auf der Ziellinie, damit Fadenkreuz und Marken genau stimmen. Zu sehen ist der Pfeil am Bogen.
    const hand = sp.pos.clone().add(new THREE.Vector3(0, lerp(1.5, 1.22, sp.ducken), 0)).addScaledVector(dir, 0.9)
    let von = this.kamera.position.clone().addScaledVector(dir, this.kameraWeite + 0.5)
    if (this.welt.kollision.trifft(von.x, von.y, von.z)) von = hand
    // Halb gespannt, im Laufen und mit einfachem Bogen streut der Pfeil.
    const streu = (0.0022 + 0.014 * (1 - sp.zug) + 0.006 * Math.min(1, sp.tempo / 2)) * this.bonus.streuung
    const [w, r] = [Math.random() * Math.PI * 2, streu * Math.sqrt(Math.random())]
    dir.x += Math.cos(w) * r * Math.cos(this.gier)
    dir.z -= Math.cos(w) * r * Math.sin(this.gier)
    dir.y += Math.sin(w) * r
    const kraft = 0.35 + 0.65 * sp.zug
    this.pfeile.schiesse(von, dir, this.#pfeilTempo(sp.zug), {
      schaden: GRUND.schaden * kraft * this.bonus.pfeil, sorte: this.munition, bogen: hand, durchschlag: this.bonus.durchschlag,
    })
    s[this.munition]--
    this.quests.schuss()
    Object.assign(sp, { zug: 0, aufgelegt: false, lege: 0, ohnePfeil: 0 })
    this.ton.spiele(this.#armbrust ? 'armbrust' : 'schuss')
    this.mache(this.#armbrust ? 9 : 5)
    if (s[this.munition] > 0) return
    if (this.#armbrust) return this.nachricht('Keine Bolzen mehr. Bogen wechseln: B')
    const naechste = PFEILARTEN.find((k) => s[k] > 0)
    if (!naechste) return
    this.nachricht(`Keine ${PFEILE[this.munition].name} mehr`)
    s.pfeilart = naechste
  }

  #weicheAus() {
    const sp = this.spieler
    if (sp.ausweichen > 0 || this.zeit < (sp.naechstesAusweichen ?? 0) || !sp.amBoden || sp.klettert || this.nahkampf.benommen > 0) return
    if (this.nahkampf.ausdauer < 4) return this.nachricht('Außer Atem')
    this.nahkampf.verbrauche(AUSDAUER.ausweichen * this.bonus.ausweichen)
    const w = sp.tempo > 0.5 ? new THREE.Vector3(sp.v.x, 0, sp.v.z).normalize() : new THREE.Vector3(Math.sin(this.gier), 0, Math.cos(this.gier))
    sp.wurf = w
    // Verbesserte Ausweichbewegungen: weiter und länger geschützt.
    const gut = 1 / this.bonus.ausweichen
    sp.ausweichen = 0.28 * gut ** 0.5
    sp.schutz = 0.4 * gut ** 0.6
    sp.naechstesAusweichen = this.zeit + 0.9
    this.zaehle('ausweichen')
    this.ton.spiele('schritt', 2)
  }

  #heile() {
    const s = this.stand
    if (!s.kraeuter) return this.nachricht('Keine Heilkräuter')
    if (s.leben >= this.maxLeben) return
    s.kraeuter--
    s.leben = Math.min(this.maxLeben, s.leben + 40 + this.bonus.heilung)
    this.ton.spiele('fund')
    this.zaehle('kraeuter')
  }

  /** U: ein Heiltrank füllt die Lebenskraft ganz auf. */
  #trinke() {
    const s = this.stand
    if (!s.traenke) return this.nachricht('Keine Heiltränke')
    if (s.leben >= this.maxLeben) return this.nachricht('Du bist bei voller Kraft')
    s.traenke--
    s.leben = this.maxLeben
    this.ton.spiele('fund')
    this.zaehle('trinken')
  }

  /** O: ein Nebeltrank macht Lorian kaum sichtbar. */
  #verhuelle() {
    const s = this.stand
    if (!s.nebeltraenke) return this.nachricht('Keine Nebeltränke')
    if (this.verhuellt) return
    s.nebeltraenke--
    this.nebelBis = this.zeit + NEBEL
    this.ton.spiele('fund')
    this.zaehle('trinken')
    this.nachricht(`Nebel umhüllt dich: ${NEBEL} Sekunden lang sehen dich Gegner nur aus der Nähe`)
  }

  /** angriff: { nahkampf, wucht, pfeil, gegner }. Ohne ihn lässt sich der Schaden nicht abwehren. */
  verletze(schaden, von, angriff) {
    const sp = this.spieler
    if (!sp.lebt || sp.schutz > 0 || this.zustand !== 'laeuft') return
    schaden = this.nahkampf.wehre(schaden, von, angriff)
    if (schaden <= 0) return
    this.verletztBis = this.zeit + 6
    this.schleichen.heraus()
    if (angriff && schaden > 5) {
      this.schleichen.flecke(sp.pos, 0.15)
      if (this.stand.leben < this.maxLeben * 0.6) this.schleichen.blutetBis = this.zeit + 14
    }
    this.stand.leben = Math.max(0, this.stand.leben - schaden * this.bonus.schutz)
    this.blutung = 0.45
    this.ton.spiele('verletzt')
    const weg = sp.pos.clone().sub(von).setY(0).normalize()
    sp.v.addScaledVector(weg, 3)
    if (this.stand.leben > 0) return
    sp.lebt = false
    sp.zug = 0
    sp.zielen = 0
    this.zustand = 'tot'
    if (document.pointerLockElement) document.exitPointerLock()
  }

  #spielerZeichnen() {
    const sp = this.spieler
    const { held } = sp
    held.figur.position.copy(sp.pos)
    held.figur.rotation.y = sp.blick - Math.PI / 2
    const d = sp.tempo > 0.2 ? winkelDiff(Math.atan2(-sp.v.x, -sp.v.z), sp.blick) : 0
    if (sp.schlag < 0) sp.wirft = false
    const waffe = (sp.schlag >= 0 && !sp.wirft) || (sp.gezogen > 0 && sp.zielen < 0.3) ? this.stand.klinge : null
    if (!this.#armbrust) held.bogen.lege(PFEILE[this.munition].art)
    held.setzePose(
      bewegungsPose({
        phase: sp.phase, tempo: sp.tempo, vor: Math.cos(d), seit: Math.sin(d), ducken: sp.ducken + (sp.ausweichen > 0 ? 0.5 : 0),
        zielen: sp.zielen, zug: sp.zug, lege: sp.lege, pitch: this.nick * sp.zielen, schlag: sp.schlag, luft: sp.luft, t: this.zeit,
        schlagart: sp.schlagart, wehr: sp.wehr, deckung: sp.deckung, armbrust: this.#armbrust, beidhaendig: waffe && KLINGEN[AUSRUESTUNG[waffe].bauart].beidhaendig,
      }),
      { waffe, schlaegt: sp.schlag >= 0, deckung: sp.deckung, pfeil: sp.aufgelegt && this.stand[this.munition] > 0, sehne: sp.aufgelegt },
    )
    held.setzePfeile(PFEILARTEN.reduce((n, k) => n + this.stand[k], 0))
    held.update(this.zeit)
    const { koerper } = held.mensch
    koerper.rotation.z = -1.5 * sp.fall ** 2
    koerper.position.y = 0.16 * sp.fall
  }

  #kamera(dt) {
    const sp = this.spieler
    const { welt, kamera } = this
    const dir = this.zielRichtung()
    const rechts = new THREE.Vector3(Math.cos(this.gier), 0, -Math.sin(this.gier))
    const anker = sp.pos.clone()
    anker.y += (sp.versteck ? 1.95 : lerp(1.62, 1.12, sp.ducken)) - sp.fall * 0.8
    // An einer Mauerkante schaut die Kamera auf der freien Seite vorbei. Beim Zielen bleibt sie dort.
    if (sp.zielen < 0.1) {
      const vor = new THREE.Vector3(-Math.sin(this.gier), 0, -Math.cos(this.gier))
      const zu = (q) => [0.6, 1.2].some((l) => welt.kollision.trifft(anker.x + rechts.x * q + vor.x * l, anker.y, anker.z + rechts.z * q + vor.z * l, 0, 0.35))
      this.seite = this.schleichen.mauer && zu(0.7) && !zu(-0.7) ? -1 : 1
    }
    this.seitlich = damp(this.seitlich ?? 1, this.seite, 7, dt)
    if (this.seitlich < 0) rechts.negate()
    const schulter = lerp(0.48, 0.62, sp.zielen) * Math.abs(this.seitlich)
    const frei = (p) => !welt.kollision.trifft(p.x, p.y, p.z, 0.16, 0.6) && welt.hoehe(p.x, p.z, p.y) + 0.22 < p.y && p.y < (welt.decke?.(p.x, p.z, p.y) ?? Infinity) - 0.25
    let s = schulter
    while (s > 0.05 && !frei(anker.clone().addScaledVector(rechts, s + 0.1))) s -= 0.12
    anker.addScaledVector(rechts, Math.max(0, s))
    const soll = lerp(sp.versteck ? 4.2 : sp.tempo > 5 ? 3.5 : 3, 1.55, sp.zielen)
    let weite = 0.3
    const p = new THREE.Vector3()
    while (weite < soll) {
      p.copy(anker).addScaledVector(dir, -(weite + 0.15))
      if (!frei(p)) break
      weite += 0.15
    }
    weite = Math.min(weite, soll)
    this.kameraWeite = weite < this.kameraWeite ? weite : damp(this.kameraWeite, weite, 7, dt)
    kamera.position.copy(anker).addScaledVector(dir, -this.kameraWeite)
    const boden = welt.hoehe(kamera.position.x, kamera.position.z, kamera.position.y) + 0.2
    if (kamera.position.y < boden) kamera.position.y = boden
    kamera.lookAt(kamera.position.clone().add(dir))
    const fov = lerp(sp.tempo > 5 ? 65 : 60, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad((46 - sp.zug * 4) / 2)) / this.zoom)), sp.zielen)
    if (Math.abs(fov - kamera.fov) > 0.05) {
      kamera.fov = damp(kamera.fov, fov, 10, dt)
      kamera.updateProjectionMatrix()
    }
    sp.held.figur.visible = this.kameraWeite > 0.55 && !sp.versteck
    // Wer zwischen Kamera und Lorian steht, wird durchscheinend.
    for (const g of this.gegner) {
      const weg = g.pos.clone().sub(kamera.position)
      const tief = -weg.x * Math.sin(this.gier) - weg.z * Math.cos(this.gier)
      const quer = Math.abs(weg.x * Math.cos(this.gier) - weg.z * Math.sin(this.gier))
      g.scheine(g.lebt && tief > -0.5 && tief < this.kameraWeite - 0.4 && quer < 1.1 && Math.abs(weg.y) < 3)
    }
  }

  // ---------- Welt und Aufgaben ----------
  /** Ein Geräusch von Lorian selbst, das auch die Anzeige zeigt. schritte: kümmert duldende Wachen nicht. */
  mache(weite, schritte = false) {
    this.schleichen.laut = Math.max(this.schleichen.laut, weite)
    this.laerm(this.spieler.pos, weite, true, schritte)
  }

  /** Wer es hört, sieht hin. Nur die Nächsten gehen nachsehen, so lässt sich eine einzelne Wache weglocken. */
  laerm(ort, weite, nurGegner = false, schritte = false, grund = 'geraeusch') {
    weite *= this.himmelslauf.stille // Regen, Wind und Schnee schlucken Geräusche
    const ohr = ort.clone().setY(ort.y + 1)
    this.gegner
      // Schläfer weckt nur, was nah oder laut ist.
      .filter((g) => g.lebt && !g.wartet && g.pos.distanceTo(ort) < weite * (g.schlaeft ? 0.45 : 1))
      // Mauern dämpfen.
      .filter((g) => g.pos.distanceTo(ort) < weite * 0.6 || this.welt.kollision.frei(g.auge, ohr, this.welt.hoehe))
      .sort((a, b) => a.pos.distanceTo(ort) - b.pos.distanceTo(ort))
      .forEach((g, i) => g.hoere(ort, schritte, grund, i < (weite > 15 ? 2 : 1)))
    if (!nurGegner) for (const t of this.tiere) t.hoere(ort)
    this.alltag?.hoere(ort, weite, schritte ? 'schritte' : grund)
  }

  #punkteAufstellen() {
    const { szene, hoehe, kollision } = this.welt
    this.truhen = new Truhen(szene)
    const holz = new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: 0.85 })
    const eisen = new THREE.MeshStandardMaterial({ color: 0x50545a, roughness: 0.5, metalness: 0.8 })
    const blatt = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })
    const stein = new THREE.MeshStandardMaterial({ color: 0x8f98a3, roughness: 0.45, flatShading: true })
    const lilieForm = bueschel(13, { anzahl: 10, hoehe: 0.6, breite: 0.05, streuung: 0.1, neigung: 0.45, unten: 0x2a4a3a, oben: 0xeae4ff })
    const krautForm = bueschel(9, { anzahl: 16, hoehe: 0.5, breite: 0.035, streuung: 0.14, neigung: 0.7, unten: 0x2f5a35, oben: 0xc9e0f5 })
    this.punkte = this.kap.PUNKTE.map((d) => {
      // y: ungefähre Höhe für Punkte auf Dächern oder unter der Erde
      const p = { ...d, pos: new THREE.Vector3(d.x, hoehe(d.x, d.z, d.y), d.z) }
      const fertig = this.stand.erledigt.has(d.id)
      if (d.person) {
        p.figur = d.person === 'verraeter' ? verraeter() : d.person === 'malrec' ? malrec() : figurVon(d.person)
        p.figur.figur.visible = !d.kommt || this.stand.erledigt.has(d.kommt)
        // Der Schmied sitzt im Käfig (personZ) und steht nach der Befreiung davor.
        const zelle = d.personZ !== undefined
        const gefangen = zelle && !fertig
        const frei = befreitBei(d)
        const x = d.steht?.[0] ?? (gefangen ? (d.personX ?? d.x) : zelle ? frei[0] : d.x)
        const z = d.steht?.[1] ?? (gefangen ? d.personZ : zelle ? frei[1] : d.z)
        p.figur.figur.position.set(x, hoehe(x, z, d.y) + (gefangen ? 0.15 : 0), z)
        p.figur.figur.rotation.y = d.blick - Math.PI / 2
        p.figur.setzeStand(fertig || d.wach)
        szene.add(p.figur.figur)
      }
      if (d.banner) {
        const g = new THREE.Group()
        const stange = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 3.8, 8).translate(0, 1.7, 0), holz)
        p.tuch = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.9, 4, 8).translate(0, 2.4, 0.07), new THREE.MeshStandardMaterial({ color: 0x7a1c18, roughness: 0.95, side: THREE.DoubleSide }))
        const wappen = new THREE.Mesh(new THREE.OctahedronGeometry(0.2).scale(0.8, 1.5, 0.3).translate(0, 2.6, 0.09), new THREE.MeshStandardMaterial({ color: 0xa8823c, roughness: 0.4, metalness: 0.8 }))
        p.tuch.add(wappen)
        for (const m of [stange, p.tuch]) {
          m.castShadow = true
          g.add(m)
        }
        g.position.copy(p.pos)
        g.rotation.y = d.blick
        p.tuch.visible = !fertig
        szene.add(g)
        kollision.kreis(d.x, d.z, 0.1, p.pos.y - 1, p.pos.y + 3.6)
      }
      if (d.truhe) {
        this.truhen.stelle(p, fertig)
        kollision.kasten(d.x, d.z, 0.9, 0.55, d.blick, p.pos.y - 1, p.pos.y + 0.6)
      }
      if (d.sammel && !fertig) {
        p.fund = new THREE.Group()
        const teil = (geo, mat, x = 0, y = 0, z = 0) => {
          const m = new THREE.Mesh(geo, mat)
          m.position.set(x, y, z)
          m.castShadow = true
          p.fund.add(m)
          return m
        }
        if (d.sammel === 'kraut') teil(krautForm, blatt)
        if (d.sammel === 'lilie') {
          teil(lilieForm, blatt)
          teil(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xe8f0ff }), 0, 0.55, 0)
        }
        if (d.sammel === 'reuse') {
          teil(new THREE.CylinderGeometry(0.28, 0.2, 0.9, 10, 1, true).rotateZ(Math.PI / 2), holz, 0, 0.35, 0).material = new THREE.MeshStandardMaterial({ color: 0x8a6a45, roughness: 1, wireframe: true })
          teil(new THREE.TorusGeometry(0.28, 0.025, 6, 14).rotateY(Math.PI / 2), holz, 0.45, 0.35, 0)
        }
        if (d.sammel === 'holz') for (let i = 0; i < 5; i++) teil(new THREE.CylinderGeometry(0.03, 0.045, 1.1 + (i % 3) * 0.2, 6).rotateZ(Math.PI / 2), holz, 0, 0.05 + (i > 2 ? 0.08 : 0), (i % 3) * 0.1 - 0.1).rotation.y = i * 0.5 - 1
        if (d.sammel === 'schluessel') {
          teil(new THREE.TorusGeometry(0.06, 0.012, 6, 16).rotateX(Math.PI / 2), eisen, 0, 0.02, 0)
          for (const [i, w] of [0.3, 1.9, 3.6].entries()) {
            const k = teil(new THREE.BoxGeometry(0.16 + i * 0.03, 0.012, 0.02).translate(0.1 + i * 0.015, 0, 0), eisen, Math.cos(w) * 0.06, 0.015, Math.sin(w) * 0.06)
            k.rotation.y = -w
          }
        }
        if (d.sammel === 'dokument') {
          const papier = new THREE.MeshStandardMaterial({ color: 0xd9ccaa, roughness: 0.9 })
          teil(new THREE.BoxGeometry(0.3, 0.02, 0.4), papier, 0, 0.01, 0).rotation.y = 0.2
          teil(new THREE.BoxGeometry(0.28, 0.02, 0.38), papier, 0.04, 0.03, 0.02).rotation.y = -0.15
          teil(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 10), new THREE.MeshStandardMaterial({ color: 0x7a1c18, roughness: 0.6 }), 0.05, 0.045, 0.06)
        }
        if (d.sammel === 'steckbrief') {
          p.fund.rotation.y = d.blick
          teil(new THREE.BoxGeometry(0.5, 0.7, 0.02), new THREE.MeshStandardMaterial({ color: 0xd9ccaa, roughness: 0.9 }), 0, 1.5, 0.12)
          teil(new THREE.CircleGeometry(0.13, 16), holz, 0, 1.6, 0.135)
          for (const y of [1.36, 1.3, 1.24]) teil(new THREE.PlaneGeometry(0.34, 0.025), holz, 0, y, 0.135)
        }
        if (d.sammel === 'stein') for (let i = 0; i < 4; i++) teil(new THREE.OctahedronGeometry(0.1 + 0.03 * (i % 2)), stein, Math.cos(i * 1.7) * 0.17, 0.07, Math.sin(i * 1.7) * 0.17).rotation.set(i, i * 2, 0)
        p.fund.position.copy(p.pos)
        p.fund.position.y += d.hoch ?? 0
        p.fund.visible = !d.chronik || Boolean(this.stand.fertig)
        szene.add(p.fund)
      }
      return p
    })
  }

  /** Was ist in Reichweite? Welcher Ort wurde betreten? */
  #umsehen() {
    const sp = this.spieler
    this.moeglich = null
    if (!sp.lebt) return
    let nah = Infinity
    if (sp.klettert) return
    if (sp.versteck) {
      const g = this.gegner.find((q) => q.lebt && !q.wartet && !q.werte.boss && q.zustand !== 'kampf' && Math.abs(q.pos.y - sp.pos.y) < 1.2 && Math.hypot(q.pos.x - sp.pos.x, q.pos.z - sp.pos.z) < 2.5)
      this.moeglich = g ? { text: 'Aus dem Versteck überwältigen', tun: () => this.#lautlos(g) } : { text: 'Versteck verlassen', tun: () => this.schleichen.heraus() }
      return
    }
    if (this.schleichen.traegt) {
      this.moeglich = { text: 'Ablegen', tun: () => this.schleichen.legeAb() }
      return
    }
    // vorrang: Zuschlag auf den Abstand, damit Handeln und Plaudern Aufgaben nicht verdecken.
    const pruefe = (pos, radius, text, tun, vorrang = 0) => {
      if (Math.abs(pos.y - sp.pos.y) > 2) return
      const d = Math.hypot(pos.x - sp.pos.x, pos.z - sp.pos.z)
      if (d < radius && d + vorrang < nah) {
        nah = d + vorrang
        this.moeglich = { text, tun }
      }
    }
    const alarm = this.gegner.some((g) => g.lebt && g.zustand === 'kampf')
    const { erledigt } = this.stand
    if (this.hochsitze.bei(sp.pos)) this.moeglich = { text: 'Keine Leiter. Ein Seilpfeil in den Strohballen am Balken würde halten', tun: () => {} }
    for (const p of this.punkte) {
      if (p.werkbank) pruefe(p.pos, 2.6, 'Pfeile fertigen', () => this.#oeffneWerkbank(p))
      if (p.station) {
        pruefe(p.pos, p.radius ?? 2, p.aktion, () => this.#station(p))
        continue
      }
      if (p.angeln) pruefe(p.pos, 2.4, this.#angelText(), () => this.#angle(p))
      if (p.laden && erledigt.has(p.id)) pruefe(p.pos, p.radius ?? 2.3, `Handeln: ${p.wer}`, () => this.#oeffneLaden(p), 0.4)
      if (erledigt.has(p.id) || !p.aktion || (p.nach && !erledigt.has(p.nach)) || (p.quest && !this.quests.offen(p))) continue
      const offen = (p.zuletzt || p.braucht) && this.#offen(p)
      const gesperrt =
        (p.ruhig && alarm && 'Erst müssen die Wachen deine Spur verlieren') ||
        (offen && p.gesperrt) ||
        (p.frei?.some((id) => !erledigt.has(id)) && (typeof p.gesperrt === 'function' ? p.gesperrt(erledigt) : p.gesperrt))
      if (gesperrt) pruefe(p.pos, p.radius ?? 2.3, gesperrt, () => this.nachricht(offen ? `Noch offen: ${offen}` : gesperrt))
      else pruefe(p.pos, p.radius ?? 2.3, p.aktion, () => this.#erledige(p))
    }
    this.quests.umsehen(pruefe)
    // Heilerinnen versorgen Lorian, sooft er kommt.
    for (const p of this.punkte) if (p.heilt && erledigt.has(p.id) && this.stand.leben < this.maxLeben && !alarm) pruefe(p.pos, p.radius ?? 2.3, p.heilt, () => this.#versorge(p), 0.3)
    for (const b of this.bewohner) {
      if (!b.ansprechbar) continue
      if (b.art === 'bettler' && !b.almosen && this.stand.muenzen >= 1) pruefe(b.pos, 2, 'Almosen geben (1 Münze)', () => this.#almosen(b), 1.4)
      else pruefe(b.pos, 2, 'Ansprechen', () => this.#plausch(b), 1.4)
    }
    for (const l of this.welt.leitern ?? []) {
      if (l.zu) continue
      if (Math.abs(sp.pos.y - l.y0) < 1.2) pruefe({ ...l.unten, y: l.y0 }, 1.5, l.hinauf ?? 'Leiter hinaufsteigen', () => this.#klettere(l, true))
      else if (!this.moeglich) pruefe({ ...l.oben, y: l.y1 }, 1.3, l.hinab ?? 'Leiter hinabsteigen', () => this.#klettere(l, false))
    }
    const { schleichen } = this
    const wachen = this.gegner.some((g) => g.lebt && !g.wartet && g.pos.distanceTo(sp.pos) < 60)
    for (const l of this.leichen) {
      if (l.beute) pruefe(l.pos, 2, l.text, () => this.#pluendere(l))
      else if (this.geduckt && wachen && !alarm) pruefe(l.pos, 2, 'Leiche wegschaffen', () => schleichen.nimmAuf(l), 0.6)
    }
    if (wachen) for (const s of schleichen.stoerungen) if (s.art === 'truhe') pruefe(s.pos, 1.9, 'Truhe wieder schließen', () => schleichen.schliesse(s.von), 0.8)
    for (const v of schleichen.heu) pruefe(v, 2, 'Verstecken', () => schleichen.hinein(v), 0.9)
    for (const f of this.gelegt) if (f.scharf) pruefe(f.pos, 1.7, 'Falle aufheben', () => this.#hebeFalle(f), 0.7)
    for (const g of this.gegner) {
      if (!g.lebt || (g.zustand === 'kampf' && !g.wirkt?.fessel) || g.werte.boss || (g.duldet && !this.geduckt && !g.wirkt?.fessel)) continue
      const hinten = g.wirkt?.fessel || g.schlaeft || Math.abs(winkelDiff(g.blick, blickZu(sp.pos, g.pos))) < 1.2
      if (hinten && Math.abs(g.pos.y - sp.pos.y) < 1.2 && Math.hypot(g.pos.x - sp.pos.x, g.pos.z - sp.pos.z) < 1.9 * Math.sqrt(this.bonus.ueberfall)) {
        this.moeglich = { text: 'Lautlos ausschalten', tun: () => this.#lautlos(g) }
        break
      }
    }
    const unten = this.nahkampf.unten()
    if (unten) this.moeglich = { text: 'Von oben überraschen', tun: () => this.nahkampf.springeAuf(unten) }
    for (const o of this.kap.ORTE) {
      // unten: der Ort liegt unter der Erde (true) oder darüber (false)
      if (o.unten !== undefined && o.unten !== sp.pos.y < -3) continue
      if (o.hoch && sp.pos.y < 6) continue
      const [x0, z0, x1, z1] = o.rechteck ?? []
      const drin = o.rechteck ? sp.pos.x > x0 && sp.pos.x < x1 && sp.pos.z > z0 && sp.pos.z < z1 : Math.hypot(o.x - sp.pos.x, o.z - sp.pos.z) <= o.r + 2
      if (this.stand.orte.has(o.id) || !drin) continue
      const vorher = this.aufgaben()
      this.stand.orte.add(o.id)
      this.erfahre(15)
      this.zaehle('orte')
      this.ortMeldung = { text: o.name, bis: this.zeit + 4.5 }
      this.#fortschritt(vorher)
    }
  }

  /** Was vor diesem Punkt noch zu tun ist, oder null. */
  #offen(p) {
    const offen = this.aufgaben().find((a) =>
      p.braucht ? p.braucht.includes(a.id) && !a.fertig : !a.freiwillig && !a.zusatz && !a.fertig && !(a.id === p.aufgabe && a.stand >= a.ziel - 1),
    )
    return offen?.text ?? null
  }

  // ---------- Lorians Versteck ----------
  /** Werkbank, Kräutertisch und Schleifstein öffnen die Fenster der Läden, Waffenwand das Inventar, alles andere das Versteck-Fenster. */
  #station(p) {
    const daheim = { versteck: true, waren: [], ankauf: {} }
    if (p.station === 'waffen') return this.oeffneKoennen('Inventar')
    if (p.station === 'pfeile') return this.#oeffneLaden({ ...p, wer: 'Werkbank im Versteck', eigenerLaden: { ...daheim, werkbank: true, gruppen: ['pfeile', 'material', 'verbesserung'] } })
    if (p.station === 'traenke') return this.#oeffneLaden({ ...p, wer: 'Kräutertisch', eigenerLaden: { ...daheim, werkbank: true, gruppen: ['trank', 'kochen'] } })
    if (p.station === 'schmiede') return this.#oeffneLaden({ ...p, wer: ausbauStufe(this.stand, 'schmiede') ? 'Schmiedeecke im Versteck' : 'Schleifstein im Versteck', eigenerLaden: { ...daheim, schmiede: true } })
    this.station = p.station
    this.schlafBericht = null
    this.zustand = 'versteck'
    this.tasten.clear()
    this.schussWunsch = this.linksAbzug = this.rechtsGedrueckt = this.mitteGedrueckt = false
    if (document.pointerLockElement) document.exitPointerLock()
  }

  schliesseStation() {
    if (this.zustand !== 'versteck') return
    this.station = null
    this.zustand = 'laeuft'
    this.#fangeMaus()
    this.speichere()
  }

  /** Schlafen im Bett: heilt, stellt die Uhr vor, bringt die Ernte ein und speichert. */
  schlafe(id) {
    const art = SCHLAF.find((a) => a.id === id)
    if (!art || this.imKampf) return
    const s = this.stand
    const h = this.himmelslauf
    const vorher = h.stunde
    h.stunde = art.bis ?? (vorher + art.dauer) % 24
    const stunden = Math.round((h.stunde - vorher + 24) % 24) || 24
    const bericht = [art.dauer ? `Du hast ${stunden} Stunden gerastet.` : `Du hast ${stunden} ${stunden === 1 ? 'Stunde' : 'Stunden'} geschlafen. Es ist ${art.bis < 8 ? 'früher Morgen' : art.bis < 12 ? 'Morgen' : 'Abend'}.`]
    const kammer = ausbauStufe(s, 'schlafkammer')
    if (kammer && !art.dauer) {
      s.ausgeruhtBis = s.gesamtzeit + AUSGERUHT.dauer
      this.ausgeruht = true
      bericht.push(`Ausgeruht: +${AUSGERUHT.leben[kammer]} Lebensenergie für die nächsten 30 Minuten.`)
    }
    this.bonus = gesamtwirkung(s)
    s.leben = this.maxLeben
    this.nahkampf.ausdauer = this.nahkampf.voll
    bericht.push('Lebensenergie voll.')
    bericht.push(...this.#ernte())
    this.speichere()
    bericht.push('Spielstand gespeichert.')
    this.ton.spiele('aufgabe', 0.6)
    this.schlafBericht = bericht
  }

  /** Garten, Stollen und Küche bringen alle 10 Minuten Spielzeit etwas ins Lager. */
  #ernte() {
    const s = this.stand
    s.ernte ??= s.gesamtzeit
    const mal = Math.min(ERNTE_MAX, Math.floor((s.gesamtzeit - s.ernte) / ERNTE_ALLE))
    if (mal < 1) return []
    s.ernte = mal === ERNTE_MAX ? s.gesamtzeit : s.ernte + mal * ERNTE_ALLE
    const texte = []
    for (const [id, [art, je]] of Object.entries(ERTRAG)) {
      const n = je[ausbauStufe(s, id)] * mal
      if (!n) continue
      const rein = Math.max(0, Math.min(n, this.lagerPlatz - (s.lager[art] ?? 0)))
      s.lager[art] = (s.lager[art] ?? 0) + rein
      texte.push(`${ausbauVon(id).name}: ${rein ? `${this.menge(art, rein)} ins Lager` : 'das Lager ist voll'}${rein && rein < n ? ', mehr passt nicht hinein' : ''}.`)
    }
    for (const t of texte) this.nachricht(t)
    return texte
  }

  get lagerPlatz() {
    return LAGERPLATZ[ausbauStufe(this.stand, 'lager')]
  }

  /** Was Lorian dabeihat und was im Lager liegt, je Sorte. Ausgelegte Fallen bleiben draußen. */
  lagerListe() {
    const s = this.stand
    return LAGERBAR.map((art) => ({ art, name: VORRAT[art][1], dabei: this.#dabei(art), lager: s.lager[art] ?? 0, voll: (s[art] ?? 0) >= this.#grenze(art), grenze: this.#grenze(art) }))
  }

  #dabei(art) {
    return Math.max(0, (this.stand[art] ?? 0) - (art === 'fallen' ? this.gelegt.length : 0))
  }

  /** n > 0: einlagern, n < 0: herausnehmen. Infinity heißt alles, was geht. */
  lagere(art, n) {
    const s = this.stand
    const im = s.lager[art] ?? 0
    const k = n > 0 ? Math.min(n, this.#dabei(art), this.lagerPlatz - im) : Math.min(-n, im, this.#grenze(art) - (s[art] ?? 0))
    if (!(k >= 1)) return 0
    s[art] = (s[art] ?? 0) + (n > 0 ? -k : k)
    s.lager = { ...s.lager, [art]: im + (n > 0 ? k : -k) }
    return k
  }

  /** Alles Material ins Lager: Holz, Federn, Feuersteine, Felle, Seile, Gift, Erz, Fisch und Fleisch. */
  lagereMaterial(arten) {
    const n = arten.reduce((summe, art) => summe + this.lagere(art, Infinity), 0)
    if (n) this.ton.spiele('nocke', 0.6)
    return n
  }

  /** Vorrat zum Bezahlen von Ausbauten und Vorbereitungen: Gepäck und Lager zusammen. */
  vorrat(art) {
    return art === 'muenzen' ? this.stand.muenzen : this.#dabei(art) + (this.stand.lager[art] ?? 0)
  }

  bezahlbar(kosten) {
    return Object.entries(kosten).every(([k, n]) => this.vorrat(k) >= n)
  }

  #bezahle(kosten) {
    const s = this.stand
    for (const [k, n] of Object.entries(kosten)) {
      if (k === 'muenzen') {
        s.muenzen -= n
        this.zaehle('ausgeben', n)
        continue
      }
      const ausGepaeck = Math.min(n, this.#dabei(k))
      s[k] -= ausGepaeck
      if (n > ausGepaeck) s.lager = { ...s.lager, [k]: (s.lager[k] ?? 0) - (n - ausGepaeck) }
    }
  }

  /** Alle Ausbauten mit erreichter Stufe und dem nächsten Schritt. */
  ausbauListe() {
    const s = this.stand
    return AUSBAUTEN.map((a) => {
      const stufe = ausbauStufe(s, a.id)
      const naechste = a.stufen[stufe] ?? null
      return { ...a, stufe, naechste, geschenkt: Boolean(a.quest && s.versteck?.includes(a.quest)), moeglich: Boolean(naechste) && this.bezahlbar(naechste.kosten) }
    })
  }

  baueAus(id) {
    const a = this.ausbauListe().find((x) => x.id === id)
    if (!a?.moeglich) return
    const s = this.stand
    this.#bezahle(a.naechste.kosten)
    s.ausbau = { ...s.ausbau, [id]: a.stufe + 1 }
    this.welt.zeigeAusbau?.((q) => ausbauStufe(s, q))
    this.bonus = gesamtwirkung(s)
    this.ton.spiele('amboss')
    this.nachricht(`Ausgebaut: ${a.name}, Stufe ${a.stufe + 1}`)
    this.erfahre(50)
    this.zaehle('ausbau')
    this.speichere()
  }

  /** Für die nächste Mission vorbereiten. Eine neue Wahl ersetzt die alte. */
  bereiteVor(id) {
    const v = vorbereitungVon(id)
    const s = this.stand
    if (!v || s.vorbereitung === id || !this.bezahlbar(v.kosten)) return
    this.#bezahle(v.kosten)
    s.vorbereitung = id
    s.unterwegs = false
    this.bonus = gesamtwirkung(s)
    s.leben = Math.min(s.leben, this.maxLeben)
    this.ton.spiele('nocke')
    this.nachricht(`Vorbereitet: ${v.name}. Gilt, bis du ins Versteck zurückkehrst`)
  }

  /** Die Karte eines Gebiets studieren: Geheime Orte erscheinen dort auf der Karte (M). Kostet eine Stunde. */
  studiere(n) {
    const s = this.stand
    if (s.studiert.includes(n) || n < 1 || n > (s.frei ?? 1)) return
    s.studiert = [...s.studiert, n]
    this.himmelslauf.stunde = (this.himmelslauf.stunde + 1) % 24
    this.erfahre(20)
    this.ton.spiele('fund', 0.5)
    this.speichere()
  }

  /** Was die studierte Karte des aktuellen Gebiets zeigt: geheime Orte, mit dem Ausguck auch versteckte Truhen. */
  get kartenwissen() {
    const s = this.stand
    const studiert = !this.imVersteck && s.studiert.includes(this.kap.KAPITEL.nummer)
    return { orte: studiert, truhen: studiert && ausbauStufe(s, 'ausguck') > 0 }
  }

  // ---------- Handwerk am Lagerfeuer ----------
  /** Das Lagerfeuer öffnet dasselbe Fenster wie ein Laden, nur mit Rezepten. */
  #oeffneWerkbank(p) {
    this.#oeffneLaden({ ...p, wer: 'Handwerk am Lagerfeuer', laden: null })
  }

  /** Was am Lagerfeuer entstehen kann: { id, name, aus, moeglich, voll }. */
  rezepte() {
    const s = this.stand
    const kann = (aus) => Object.entries(aus).every(([k, n]) => s[k] >= n)
    // Im Versteck: Die Werkstatt gibt mehr Pfeile, die Lagerküche spart ein Heilkraut je Trank.
    const daheim = Boolean(this.handel?.laden.versteck)
    const mehr = daheim ? [1, 1.5, 2][ausbauStufe(s, 'werkstatt')] : 1
    const spart = daheim ? ausbauStufe(s, 'kueche') : 0
    const liste = REZEPTE.map((r) => {
      const [[art, roh]] = Object.entries(r.gibt)
      const n = Math.round(roh * mehr)
      return { ...r, gibt: { [art]: n }, gruppe: 'pfeile', name: `${n} ${VORRAT[art][n === 1 ? 0 : 1]}`, text: PFEILE[art].text, moeglich: kann(r.aus), voll: s[art] >= this.#grenze(art) }
    })
    // Tränke herstellen: ab Rang 1 Heiltrank, ab Rang 2 Nebeltrank, mit Rang 3 aus weniger Kräutern.
    const t = this.bonus.traenke
    const trank = (id, art, aus, text) => ({ id, gruppe: 'trank', gibt: { [art]: 1 }, aus, trank: true, name: `1 ${VORRAT[art][0]}`, text, moeglich: kann(aus), voll: s[art] >= this.#grenze(art) })
    const kraut = (n) => Math.max(1, n - spart)
    if (t >= 1) liste.push(trank('heiltrank', 'traenke', { kraeuter: kraut(t >= 3 ? 2 : 3) }, 'Füllt die Lebensenergie ganz auf (U)'))
    if (t >= 2) liste.push(trank('nebeltrank', 'nebeltraenke', { kraeuter: kraut(t >= 3 ? 1 : 2), steine: 1 }, 'Gegner sehen dich eine Weile nur aus der Nähe (O)'))
    for (const h of HANDWERK) {
      if (h.stueck) {
        const hat = s.ausruestung.includes(h.stueck)
        liste.push({ ...h, name: AUSRUESTUNG[h.stueck].name, text: AUSRUESTUNG[h.stueck].text.replace(/^Selbst gefertigt: (.)/, (_, b) => b.toUpperCase()), fertig: hat, moeglich: !hat && kann(h.aus) })
        continue
      }
      const [[art, n]] = Object.entries(h.gibt)
      liste.push({ ...h, name: `${n} ${VORRAT[art][n === 1 ? 0 : 1]}`, moeglich: kann(h.aus), voll: s[art] >= this.#grenze(art) })
    }
    liste.push({ id: 'koecher', gruppe: 'verbesserung', name: 'Größerer Köcher', text: 'Platz für 60 Holzpfeile', aus: { felle: FELLE_KOECHER }, fertig: s.grosserKoecher, moeglich: !s.grosserKoecher && s.felle >= FELLE_KOECHER })
    return liste
  }

  fertige(r) {
    if (!r?.moeglich || r.voll) return
    for (const [k, n] of Object.entries(r.aus)) this.stand[k] -= n
    if (r.gibt) this.sammle(r.gibt)
    if (r.stueck) this.sammle({ ausruestung: r.stueck })
    this.zaehle(`fertig_${r.id}`, r.gibt ? Object.values(r.gibt).reduce((a, b) => a + b, 0) : 1)
    if (r.trank) this.zaehle('trank')
    else if (r.gruppe === 'pfeile') this.zaehle('handwerk', Object.values(r.gibt).reduce((a, b) => a + b, 0))
    if (r.id === 'koecher') {
      this.stand.grosserKoecher = true
      this.ton.spiele('aufgabe')
      this.nachricht(`Größerer Köcher: Platz für ${this.#grenze('pfeile')} Holzpfeile`)
    }
  }

  #grenze(art) {
    return VORRAT[art][2] + (art === 'pfeile' && this.stand.grosserKoecher ? 20 : 0)
  }

  /** Jemand im Gefangenenlager hat Lorian entdeckt. */
  lagerAlarm() {
    if (!this.stand.entdeckt) this.ton.spiele('horn')
    this.stand.entdeckt = true
  }

  #benutze() {
    this.moeglich?.tun()
  }

  #lautlos(g) {
    const sp = this.spieler
    this.schleichen.heraus()
    sp.blick = blickZu(sp.pos, g.pos)
    sp.schlag = 0.35
    sp.schlagart = 2
    this.nahkampf.hieb = null
    sp.traf = true
    sp.gezogen = 1.5
    g.leide(9999, { leise: true })
    this.ton.spiele('treffer', 0.5)
  }

  sammle(gibt, still = false) {
    const s = this.stand
    const texte = []
    if (gibt.muenzen > 0) this.zaehle('muenzen', gibt.muenzen)
    for (const art of Object.keys(VORRAT)) {
      if (!gibt[art]) continue
      const n = Math.max(0, Math.min(gibt[art], this.#grenze(art) - s[art]))
      s[art] += n
      if (n > 0 && (art === 'felle' || art === 'holz')) this.zaehle(art, n)
      if (n > 0) texte.push(`+${n} ${VORRAT[art][n === 1 ? 0 : 1]}`)
      else if (!still) texte.push(`${VORRAT[art][1]}: voll`)
    }
    if (gibt.ausruestung && !s.ausruestung.includes(gibt.ausruestung)) {
      s.ausruestung = [...s.ausruestung, gibt.ausruestung]
      this.zaehle('ausruestung', s.ausruestung.length, true)
      this.zaehle('waffen', boegenVon(s).length + klingenVon(s).length, true)
      this.bonus = gesamtwirkung(s)
      const neuerBogen = AUSRUESTUNG[gibt.ausruestung].art === 'bogen'
      const klinge = AUSRUESTUNG[gibt.ausruestung].art === 'schwert'
      if (klinge && schaerfer(gibt.ausruestung, s.klinge)) this.wechsleKlinge(gibt.ausruestung)
      for (const [k, n] of Object.entries(AUSRUESTUNG[gibt.ausruestung].dazu ?? {})) s[k] = Math.min(this.#grenze(k), s[k] + n)
      if (neuerBogen && besser(gibt.ausruestung, s.bogen)) this.wechsleBogen(gibt.ausruestung)
      const { name, text } = AUSRUESTUNG[gibt.ausruestung]
      texte.push(neuerBogen || klinge ? `Neue Waffe: ${name} (I)` : `${name}: ${text}`)
    }
    if (gibt.schwert) {
      texte.push(s.schwert ? 'Ein weiteres Schwert, du trägst schon eines' : 'Schwert erhalten')
      const erstes = !s.schwert
      s.schwert = true
      if (erstes && schaerfer('soldatenschwert', s.klinge)) this.wechsleKlinge('soldatenschwert')
    }
    if (!texte.length) return false
    if (!still) this.ton.spiele('fund')
    this.nachricht(texte.join(', '))
    return true
  }

  #pluendere(l) {
    this.zaehle('pluendern')
    if (!l.wer) this.zaehle('ausnehmen')
    this.sammle(l.beute)
    l.beute = null
    // Durchsuchte Gegner bleiben liegen und lassen sich wegschaffen.
    if (!l.wer || l.wer.werte.boss) this.leichen.splice(this.leichen.indexOf(l), 1)
  }

  /** Punkte mit folge: { gruppe, nr } müssen der Reihe nach benutzt werden, sonst beginnt das Rätsel von vorn. */
  #falscheFolge(p) {
    const gruppe = this.kap.PUNKTE.filter((q) => q.folge?.gruppe === p.folge.gruppe)
    if (gruppe.every((q) => q.folge.nr >= p.folge.nr || this.stand.erledigt.has(q.id))) return false
    const vorher = this.aufgaben()
    for (const q of gruppe) {
      if (!this.stand.erledigt.delete(q.id)) continue
      if (q.schalter) this.welt.schalte?.(q.schalter, false, true)
    }
    this.ton.spiele('verletzt', 0.3)
    this.nachricht(p.folge.falsch)
    this.#fortschritt(vorher)
    return true
  }

  #erledige(p) {
    if (p.folge && this.#falscheFolge(p)) return
    if (p.text) {
      // text darf von früheren Entscheidungen abhängen.
      const text = typeof p.text === 'function' ? p.text(this.stand.wahl) : p.text
      this.dialog = { punkt: p, seite: 0, text }
      this.zustand = 'dialog'
      this.tasten.clear()
      this.schussWunsch = this.linksAbzug = this.rechtsGedrueckt = this.mitteGedrueckt = false
      return
    }
    this.#schliesseAb(p)
  }

  dialogWeiter() {
    const { punkt, seite, text, option, waehlt } = this.dialog
    if (waehlt) return
    if (seite < text.length - 1) {
      this.dialog = { ...this.dialog, seite: seite + 1 }
      return
    }
    if (punkt.wahl && !option) {
      this.dialog = { ...this.dialog, waehlt: true }
      if (document.pointerLockElement) document.exitPointerLock()
      return
    }
    this.dialog = null
    this.zustand = 'laeuft'
    if (!document.pointerLockElement) this.#fangeMaus()
    if (option?.spaeter) return
    if (option?.scheitert) return this.quests.scheitere(punkt.quest, option.scheitert)
    if (option?.falsch) {
      this.frevel = 8
      return
    }
    if (option) this.#folge(punkt, option)
    if (!punkt.plausch) this.#schliesseAb(punkt)
  }

  /** Warum eine Antwort gerade nicht möglich ist, oder null. */
  wahlGesperrt(o) {
    if (o.kostet && this.stand.muenzen < o.kostet) return `${o.kostet} Münzen nötig`
    const offen = o.braucht && this.aufgaben().find((a) => a.id === o.braucht && !a.fertig)
    return offen ? `${offen.text}: ${offen.stand}/${offen.ziel}` : null
  }

  /** Lorian entscheidet sich für eine Antwort. */
  waehle(i) {
    const option = this.dialog?.waehlt && this.dialog.punkt.wahl[i]
    if (!option || this.wahlGesperrt(option)) return
    this.dialog = { punkt: this.dialog.punkt, text: option.antwort, seite: 0, option }
  }

  /**
   * Folgen einer Antwort. wert: wird gemerkt. gibt, kostet: Vorräte. zeigt: Punkte auf dem Kompass.
   * entfernt: Gegner, die nicht mehr eingreifen. trifft: [Gegner, Anteil des Lebens]. faellt: ein Kniender stirbt.
   */
  #folge(punkt, o) {
    const { wahl, erledigt, gezeigt } = this.stand
    wahl[punkt.merkt ?? punkt.id] = o.wert
    if (o.kostet) this.stand.muenzen -= o.kostet
    if (o.gibt) this.sammle(o.gibt)
    o.zeigt?.forEach((id) => gezeigt.add(id))
    for (const g of this.gegner.filter((g) => o.entfernt?.includes(g.id))) {
      erledigt.add(g.id)
      g.modell.figur.removeFromParent()
      this.gegner.splice(this.gegner.indexOf(g), 1)
    }
    for (const g of this.gegner) {
      if (g.id === o.trifft?.[0]) g.leben *= o.trifft[1]
      if (g.id === o.faellt) g.stirb()
    }
  }

  /** Geduckt an einer Lauschstelle: das Gespräch läuft Zeile für Zeile, solange Lorian nah und unentdeckt ist. */
  #lausche(dt) {
    this.lauscht = null
    const { erledigt } = this.stand
    const sp = this.spieler
    const p = this.punkte.find((q) => q.lausch && !erledigt.has(q.id) && (!q.nach || erledigt.has(q.nach)) && Math.abs(q.pos.y - sp.pos.y) < 2 && Math.hypot(q.pos.x - sp.pos.x, q.pos.z - sp.pos.z) < (q.radius ?? 2.5))
    if (!p || !sp.lebt) return
    if (this.gegner.some((g) => g.lebt && g.zustand === 'kampf')) return
    if (sp.ducken < 0.5) {
      this.lauscht = '|Stimmen. Schleichen (C), um zu lauschen'
      return
    }
    p.gehoert = (p.gehoert ?? 0) + dt
    let rest = p.gehoert
    for (const [wer, text] of p.lausch) {
      rest -= 1.8 + text.length * 0.05
      if (rest > 0) continue
      this.lauscht = `${wer}|${text}`
      return
    }
    this.nachricht('Gespräch belauscht')
    this.#schliesseAb(p)
  }

  #versorge(p) {
    this.stand.leben = this.maxLeben
    this.zaehle('versorgt')
    this.nachricht(`${p.wer} versorgt deine Wunden`)
  }

  /** Eine Münze für einen Bettler. Dafür verrät er etwas, das stimmt. */
  #almosen(b) {
    this.stand.muenzen -= 1
    b.almosen = true
    this.erfahre(5)
    this.zaehle('almosen')
    this.#plausch(b, { id: `${b.id}:almosen`, wer: b.name, text: ['Danke. Dafür verrate ich dir etwas.', this.alltag.geruecht()], plausch: true })
  }

  #plausch(b, eigen) {
    this.zaehle('plausch')
    const punkt = eigen ?? b.rede()
    this.dialog = { punkt, seite: 0, text: punkt.text }
    this.zustand = 'dialog'
    this.tasten.clear()
    this.schussWunsch = this.linksAbzug = this.rechtsGedrueckt = this.mitteGedrueckt = false
  }

  #schliesseAb(p) {
    const vorher = this.aufgaben()
    this.stand.erledigt.add(p.id)
    p.zeigt?.forEach((id) => this.stand.gezeigt.add(id))
    if (p.gibt) this.sammle(p.truhe ? this.reicher(p.gibt) : p.gibt)
    if (p.truhe) this.erfahre(15)
    if (p.truhe) this.zaehle('truhen_alle')
    if (p.truhe && (p.versteckt ?? VERSTECKT.has(p.aufgabe))) this.zaehle('truhen')
    this.schleichen.geoeffnet(p)
    if (p.chronik) this.#chronik()
    if (p.deckel) this.truhen.oeffne(p)
    if (p.tuch) p.tuch.visible = false
    if (p.frevel) this.frevel = 3
    if (p.laut) this.laerm(p.pos, p.laut)
    if (p.schalter) {
      this.welt.schalte?.(p.schalter, false)
      this.ton.spiele('kette')
    }
    for (const g of this.gegner) if (g.erscheint === p.id) g.tritt()
    p.fund?.removeFromParent()
    if (p.unentdeckt && !this.stand.entdeckt) {
      this.nachricht('Unentdeckt ins Lager gelangt')
      this.sammle(p.unentdeckt)
    }
    if (p.figur) {
      p.figur.setzeStand(true, this.zeit)
      if (p.personZ !== undefined) {
        const [x, z] = befreitBei(p)
        p.figur.figur.position.set(x, this.welt.hoehe(x, z), z)
      }
      p.figur.figur.rotation.y = blickZu(p.figur.figur.position, this.spieler.pos) - Math.PI / 2
    }
    if (p.film) this.zeigeFilm(typeof p.film === 'function' ? p.film(this) : p.film)
    if (p.quest) this.quests.punktFertig(p)
    this.#fortschritt(vorher)
    if (p.laden && this.zustand === 'laeuft') this.#oeffneLaden(p)
  }

  /** Für Hauptquests, die ohne einen Punkt enden, zum Beispiel mit einem Kampf. */
  fortschritt(vorher) {
    this.#fortschritt(vorher)
  }

  #fortschritt(vorher) {
    const nachher = this.aufgaben()
    nachher.forEach((a, i) => {
      if (a.fertig && !vorher[i].fertig && !a.quest) {
        this.nachricht(`Aufgabe erfüllt: ${a.text}`)
        this.ton.spiele('aufgabe')
        this.erfahre(a.freiwillig ? 40 : 60)
        if (a.belohnung) this.sammle(a.belohnung)
      }
    })
    this.speichere()
    if (nachher.every((a) => a.fertig || a.freiwillig || a.zusatz) && !this.stand.fertig) this.#kapitelEnde()
  }

  /** Das Gebiet bleibt offen; gespeichert wird schon der Aufbruch ins nächste. */
  #kapitelEnde() {
    const n = this.kap.KAPITEL.nummer
    this.stand.fertig = true
    this.stand.erledigt.add(NACH_DEM_ENDE)
    const seite = this.punkte.find((p) => p.chronik)?.fund
    if (seite) seite.visible = true
    this.stand.frei = Math.max(this.stand.frei, n + 1)
    this.himmelslauf.sekunden = 75
    this.speichere()
    if (n < LETZTES) sichereStand(reiseStand(this.abbild(), n + 1))
    this.beendet = true
    if (document.pointerLockElement) document.exitPointerLock()
    this.zeigeFilm(this.kap.endeFilm?.(this) ?? endeFilm(this), () => {
      this.zustand = 'ende'
      if (document.pointerLockElement) document.exitPointerLock()
      this.ton.stumm()
    })
  }

  /** Eine Seite der Chronik. Wer alle zehn hat, bekommt das letzte Geschenk der Krähe. */
  #chronik() {
    const { welten, kapitel } = this.stand
    const n = 1 + Object.entries(welten).filter(([k, w]) => Number(k) !== kapitel && w.erledigt?.includes('chronik')).length
    this.erfahre(100)
    this.zaehle('chronik')
    this.nachricht(`Chronik von Avaron: ${n} von ${LETZTES} Seiten`)
    if (n === LETZTES) this.sammle({ ausruestung: 'kraehenfeder' })
  }

  gegnerBesiegt(g, leise) {
    const vorher = this.aufgaben()
    const streuner = g.id.startsWith('streuner') // kommen bei jedem Besuch wieder
    if (!streuner) this.stand.erledigt.add(g.id)
    this.erfahre((g.werte.boss ? 200 : Math.round(g.werte.leben / 5)) + (leise ? 10 : 0))
    this.zaehle('besiegt')
    if (['ritter', 'soeldner', 'bandit', 'hauptmann', 'wache'].includes(g.art)) this.zaehle(g.art)
    if (g.werte.boss) this.zaehle('boss')
    // Punkte mit bei wandern zu dem Besiegten.
    for (const p of this.punkte) if (p.bei === g.id) p.pos.copy(g.pos)
    this.welt.schalte?.(`${g.id}:tot`)
    this.truppen.gefallen(g)
    this.leichen.push({ wer: g, pos: g.pos, beute: this.#fund(g), text: `${g.werte.name ?? 'Soldat'} durchsuchen` })
    this.schleichen.stoere('leiche', g.pos, { von: g })
    if (leise) {
      if (!streuner) this.stand.erledigt.add(`leise:${g.id}`)
      this.nachricht('Lautlos ausgeschaltet')
      this.zaehle('lautlos')
    }
    this.#fortschritt(vorher)
  }

  /** Ein Boss ruft bei halbem Leben Verstärkung: Gegner mit erscheint 'id:halb' treten auf. */
  verstaerkung(id) {
    this.stand.erledigt.add(id)
    this.welt.schalte?.(id)
    const neu = this.gegner.filter((g) => g.erscheint === id)
    if (neu.length) this.nachricht('Verstärkung stürmt herein!')
    neu.forEach((g) => g.tritt())
  }

  /** Beute, dazu heile Pfeile, die noch in ihm stecken, und manchmal besondere aus seinem Köcher. */
  #fund(wer) {
    const beute = { ...wer.werte.beute }
    for (const k of wer.pfeile ?? []) beute[k] = (beute[k] ?? 0) + 1
    const [art, n, chance] = wer.werte.boss ? ['sternpfeile', 2, 1] : (KOECHERFUND[wer.art] ?? [])
    if (art && Math.random() < chance) beute[art] = (beute[art] ?? 0) + n
    for (const [k, m] of Object.entries(ZUSATZBEUTE[wer.art] ?? {})) if (k !== 'aepfel' && k !== 'brot' ? true : Math.random() < 0.4) beute[k] = (beute[k] ?? 0) + m
    return this.reicher(beute)
  }

  /** Alle zwei Sekunden: Tiere, deren Zeit um ist, erscheinen wieder an ihrem Platz, wenn Lorian weit genug weg ist. */
  #tiereKehrenZurueck(dt) {
    this.tierUhr = (this.tierUhr ?? 0) - dt
    if (this.tierUhr > 0) return
    this.tierUhr = 2
    const s = this.stand
    if (!s.tierZurueck) return
    for (const [id, wann] of Object.entries(s.tierZurueck)) {
      if (wann > s.gesamtzeit) continue
      const d = this.kap.TIERE.find((x) => x.id === id)
      if (d && Math.hypot(this.spieler.pos.x - d.x, this.spieler.pos.z - d.z) < TIER_ABSTAND) continue
      const rest = { ...s.tierZurueck }
      delete rest[id]
      s.tierZurueck = rest
      if (!d) continue
      // Das alte, erlegte Tier verschwindet, ein neues tritt an seine Stelle
      const alt = this.tiere.find((t) => t.id === id)
      if (alt?.lebt) continue
      if (alt) {
        this.welt.szene.remove(alt.modell.figur)
        this.tiere.splice(this.tiere.indexOf(alt), 1)
      }
      this.tiere.push(new Wildtier(this, d))
    }
  }

  tierErlegt(t) {
    const vorher = this.aufgaben()
    this.stand.erledigt.add(t.id)
    const beute = this.#fund(t)
    // Besseres Jagen: öfter ein Fell mehr.
    if (beute.felle && Math.random() < this.bonus.jagd - 1) beute.felle++
    this.leichen.push({ pos: t.pos, beute, text: `${t.werte.name} ausnehmen` })
    this.zaehle('jagd')
    this.erfahre(10) // jedes erlegte Tier
    if (this.kommtWieder(t)) {
      const [von, bis] = TIER_ZURUECK
      this.stand.tierZurueck = { ...this.stand.tierZurueck, [t.id]: this.stand.gesamtzeit + von + Math.random() * (bis - von) }
    }
    if (['wolf', 'hirsch', 'eber', 'baer', 'moorbestie', 'echse'].includes(t.art)) this.zaehle(t.art)
    if (t.art === 'baer' || t.art === 'moorbestie') this.zaehle('grosswild')
    this.#fortschritt(vorher)
  }

  scheibeGetroffen(s) {
    if (this.stand.erledigt.has(s.id)) return
    const vorher = this.aufgaben()
    this.stand.erledigt.add(s.id)
    this.zaehle('scheiben')
    this.stand.orte.add('uebung')
    this.nachricht('Zielscheibe getroffen')
    this.#fortschritt(vorher)
  }

  /** Automatisches Speichern (bei Aufgaben, Funden, jede Minute). In den Optionen abschaltbar. */
  speichere() {
    if (!this.spieler.lebt || this.beendet || !leseAutospeichern()) return
    sichereStand({ ...this.abbild(), gesichert: Date.now() })
    this.gesichert = this.zeit
  }

  /** Von Hand auf einem der Plätze sichern (PLATZ_ZAHL). Ohne Autospeichern wird das auch der Stand für „Fortsetzen“. */
  sichereAuf(platz) {
    if (this.imKampf) return false
    const ok = sicherePlatz(platz, this.abbild())
    if (ok && !leseAutospeichern()) sichereStand({ ...this.abbild(), gesichert: Date.now() })
    return ok
  }

  /** Der Spielstand, wie er im Browser abgelegt wird. */
  abbild() {
    const s = this.stand
    return ergaenze({
      ...s,
      // Nie mitten im Kampf mit wenig Leben festhängen.
      leben: Math.max(60, s.leben),
      pfeile: Math.max(10, s.pfeile),
      x: this.spieler.pos.x, y: this.spieler.pos.y, z: this.spieler.pos.z, blick: this.gier, stunde: this.himmelslauf.stunde,
      erledigt: [...s.erledigt], gezeigt: [...s.gezeigt], orte: [...s.orte],
    })
  }

  ende() {
    this.renderer.setAnimationLoop(null)
    this.aufraeumen.forEach((fn) => fn())
    this.ton.ende()
    this.welt.ende()
    if (document.pointerLockElement) document.exitPointerLock()
    this.welt.szene.traverse((o) => {
      o.geometry?.dispose()
      o.shadow?.dispose?.()
      o.material?.map?.dispose()
      o.material?.bumpMap?.dispose()
      o.material?.dispose()
      if (o.isInstancedMesh) o.dispose()
    })
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }
}

// Entwicklung: Ändert sich diese Datei, die Seite ganz neu laden. Sonst liefe die alte Spielrunde mit dem alten Code weiter.
if (import.meta.hot) import.meta.hot.accept(() => location.reload())
