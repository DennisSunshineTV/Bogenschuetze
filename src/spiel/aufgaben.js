import { hauptAufgaben, questStand } from '../quests/plan.js'
import { NACH_DEM_ENDE, mitRueckkehr } from '../kapitel/rueckkehr.js'

const WILD = ['hirsch', 'eber']

/** Stand aller Aufgaben eines Kapitels. erledigt und orte sind Mengen. */
export function aufgabenStand({ AUFGABEN, PUNKTE, SOLDATEN, TIERE, QUESTS = [] }, { erledigt, orte, ausruestung, zaehler = {}, wahl = {} }) {
  const anzahl = (liste) => liste.filter((x) => erledigt.has(x.id)).length
  const mit = (anfang) => [...erledigt].filter((id) => id.startsWith(anfang)).length
  const liste = AUFGABEN.map((a) => {
    let stand
    if (a.zaehlt === 'soldaten') stand = anzahl(SOLDATEN)
    else if (a.zaehlt === 'scheiben') stand = mit('scheibe')
    else if (a.zaehlt === 'wild') stand = anzahl(TIERE.filter((t) => (a.art ? t.art === a.art : WILD.includes(t.art))))
    // Verkaufte Stücke zählen weiter: der Zähler merkt sich, wie viele es je waren.
    else if (a.zaehlt === 'ausruestung') stand = Math.max(ausruestung.length, zaehler.ausruestung ?? 0)
    else if (a.zaehlt === 'wahl') stand = wahl[a.wahl] ? 1 : 0
    else if (a.zaehlt === 'ort') stand = orte.has(a.ort) ? 1 : 0
    else if (a.zaehlt === 'orte') stand = a.orte.filter((o) => orte.has(o)).length
    else if (a.zaehlt === 'einer') stand = a.orte.some((o) => orte.has(o)) ? 1 : 0
    else if (a.zaehlt === 'besiegt') stand = a.ids.filter((id) => erledigt.has(id)).length
    else if (a.zaehlt === 'lautlos') stand = mit('leise:')
    else stand = anzahl(PUNKTE.filter((p) => p.aufgabe === a.id))
    const sichtbar = stand > 0 || ((!a.nach || erledigt.has(a.nach)) && (!a.ab || orte.has(a.ab)))
    return { ...a, stand: Math.min(stand, a.ziel), fertig: stand >= a.ziel, sichtbar }
  })
  return [...liste, ...hauptAufgaben(QUESTS, erledigt)]
}

/** Fortschritt eines Gebiets für die Reisekarte, ohne die Welt zu laden. */
export function gebietStand(kapitel, stand) {
  const kap = mitRueckkehr(kapitel)
  const n = kap.KAPITEL.nummer
  const w = stand?.welten?.[n]
  const frei = (stand?.frei ?? 1) >= n
  const menge = { erledigt: new Set(w?.erledigt ?? []), orte: new Set(w?.orte ?? []), ausruestung: w ? (stand.ausruestung ?? []) : [], zaehler: w ? (stand.zaehler ?? {}) : {}, wahl: w ? stand.wahl : {} }
  if (w?.fertig) menge.erledigt.add(NACH_DEM_ENDE)
  // Was nach dem Sieg in Valenfurt geschieht, gehört zu Kapitel 10.
  const aufgaben = aufgabenStand(kap, menge).filter((a) => !(a.quest && a.zusatz))
  // Die Chronikseite zählt für sich.
  const eigene = aufgaben.filter((a) => a.id !== 'chronik')
  const summe = eigene.reduce((s, a) => s + a.stand / a.ziel, 0) / eigene.length
  const quests = questStand((kapitel.QUESTS ?? []).filter((q) => !q.haupt), w?.quests, menge.erledigt)
  const orte = kap.ORTE.filter((o) => menge.orte.has(o.id)).length
  return {
    frei,
    besucht: Boolean(w),
    fertig: Boolean(w?.fertig) || (stand?.frei ?? 1) > n,
    prozent: Math.round(summe * 60 + (quests.reduce((s, x) => s + x.anteil, 0) / quests.length) * 15 + (orte / kap.ORTE.length) * 20 + (menge.erledigt.has('chronik') ? 5 : 0)),
    // Was die Geschichte noch nicht verraten hat, bleibt weg.
    aufgaben: aufgaben.filter((a) => a.sichtbar || (a.freiwillig && a.id !== 'chronik')),
    haupt: [aufgaben.filter((a) => !a.freiwillig && a.fertig).length, aufgaben.filter((a) => !a.freiwillig).length],
    quests: quests.filter((x) => x.s !== 'verborgen').map(({ q, s, anteil }) => ({ id: q.id, name: q.name, s, anteil })),
    questzahl: [quests.filter((x) => x.s === 'fertig').length, quests.length],
    orte: [orte, kap.ORTE.length],
    // Namen der schon besuchten Orte (die übrigen bleiben ungenannt)
    ortNamen: kap.ORTE.filter((o) => menge.orte.has(o.id)).map((o) => o.name),
    chronik: menge.erledigt.has('chronik'),
    laeden: kap.PUNKTE.some((p) => p.laden),
  }
}
