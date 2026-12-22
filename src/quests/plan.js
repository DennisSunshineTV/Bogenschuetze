// Macht aus den Questdaten eines Kapitels Punkte und Orte, mit denen das Spiel rechnet.
// Eine Quest merkt sich ihren Weg über Marken in "erledigt": q:<id>:0 heißt angenommen, q:<id>:1 erster Schritt fertig und so weiter.

/**
 * Aufbau einer Quest:
 * id, name, text (Beschreibung), ziel (Missionsziel), stufe (1 leicht, 2 mittel, 3 schwer), hinweis (wo man sie findet),
 * geber: { x, z, y, person, blick, wer, aktion, text, ja, nein, sammel }, schritte, belohnung, dank.
 *
 * art eines Schritts:
 * punkte    { punkte, ziel, kette, ids, gegner } alles erledigen. kette: der Reihe nach. ids: vorhandene Punkte des Kapitels
 * ort       { x, z, y, r }
 * kampf     { wellen, start, schutz, ids } ids: vorhandene Gegner oder Tiere des Kapitels
 * begleite  { leute, von, nach, r }
 * jage      { person, start, weg, tempo, wer, fang, flieht }
 * schiesse  { start, stand, ziele, zeit, schuesse, gegen }
 * raetsel   { typ, teile, los } typ: dreh | gitter
 * heimlich  { start, ziele, wachen }
 * ende      wartet auf das Ende des Kapitels
 * helfer: [{ art, x, z }] Mitkämpfer für diesen Schritt. frist: Sekunden, fristText: Grund des Scheiterns.
 * Hauptquests haben haupt: '1.4' und auftakt (erste Zeile der Aufgabe). Sie gehören zu den Hauptaufgaben des Kapitels.
 * frei: Marke, ohne die es die Quest nicht gibt. heim: Nummer des Kapitels, unter dem sie im Tagebuch steht.
 * Zusätzlich: suche { x, z } zeigt ein Suchgebiet statt der genauen Stellen, rueck: ab welchem Schritt ein neuer Versuch beginnt.
 */
export const marke = (id, k) => `q:${id}:${k}`
export const FERTIG = 'fertig'

const schrittPunkte = (q, s, k) => {
  const liste = s.punkte ?? []
  return liste.map((p, i) => ({
    ...p,
    id: marke(q.id, `${k}:${i}`),
    quest: q.id,
    schritt: k,
    nach: s.kette && i ? marke(q.id, `${k}:${i - 1}`) : marke(q.id, k),
    // Leute, die erst mit diesem Schritt auftauchen
    kommt: p.person ? (p.da ? undefined : marke(q.id, k)) : undefined,
    wach: p.person ? p.wach !== false : undefined,
  }))
}

/** Gibt es die Quest in dieser Welt schon? */
export const gilt = (q, erledigt) => !q.frei || erledigt.has(q.frei)
/** Hauptquests folgen aufeinander. Wer an der Reihe ist, steht in der Aufgabenliste. */
export function bekannt(quests, q, erledigt) {
  if (!q.haupt || !gilt(q, erledigt) || (q.geber.nach && !erledigt.has(q.geber.nach))) return false
  const vorher = quests.filter((x) => x.haupt && !x.frei)
  const v = q.frei ? null : vorher[vorher.indexOf(q) - 1]
  return !v || erledigt.has(marke(v.id, v.schritte.length))
}

export function plane(quests) {
  const PUNKTE = quests.flatMap((q) => {
    const g = q.geber
    const da = q.frei ? { kommt: q.frei } : {}
    return [
      {
        ...da,
        ...g,
        id: marke(q.id, 'geber'),
        quest: q.id,
        geber: true,
        // Eine Tafel oder ein Brief bleibt liegen, auch wenn die Quest angenommen ist.
        bleibt: true,
        wach: g.wach !== false,
        blick: g.blick ?? 0,
        aktion: g.aktion ?? `Mit ${g.wer} sprechen`,
        wahl: [
          { text: g.ja ?? 'Ich kümmere mich darum.', wert: 'ja', antwort: [].concat(g.dann ?? 'Ich verlasse mich auf dich.') },
          { text: g.nein ?? 'Nicht jetzt.', spaeter: true, antwort: [].concat(g.sonst ?? 'Du weißt, wo du mich findest.') },
        ],
      },
      // Zuschauer und Wettkämpfer: stehen da, ohne etwas zu wollen
      ...(q.statisten ?? []).map((p, i) => ({ ...da, ...p, id: marke(q.id, `s${i}`), wach: true, blick: p.blick ?? 0 })),
      // Ein Händler, der erst nach der Quest öffnet
      ...(q.haendler ? [{ wach: true, ...q.haendler, id: marke(q.id, 'laden'), nach: marke(q.id, q.schritte.length), kommt: marke(q.id, q.schritte.length), aktion: `Mit ${q.haendler.wer} sprechen` }] : []),
      ...q.schritte.flatMap((s, k) => schrittPunkte(q, s.rueckkehr ? { punkte: [{ x: g.x, z: g.z, y: g.y, radius: g.radius, wer: g.wer, aktion: g.aktion ?? `Mit ${g.wer} sprechen`, text: s.rueckkehr, blickZu: true, ...s.punkt }] } : s, k)),
    ]
  })
  return { PUNKTE, ORTE: quests.flatMap((q) => q.orte ?? []) }
}

/** Die Hauptquests als Hauptaufgaben des Kapitels. */
export function hauptAufgaben(quests, erledigt) {
  return quests.filter((q) => q.haupt && gilt(q, erledigt)).map((q) => {
    const n = q.schritte.length
    let k = 0
    while (k < n && erledigt.has(marke(q.id, k + 1))) k++
    const laeuft = erledigt.has(marke(q.id, 'geber'))
    const fertig = k >= n
    const teil = !fertig && laeuft ? schrittStand(q, k, erledigt) : { stand: 0, ziel: 1 }
    return {
      id: `haupt:${q.id}`, quest: q.id, text: q.name, stand: fertig ? 1 : 0, ziel: 1, fertig, zusatz: Boolean(q.frei),
      schritt: fertig ? null : laeuft ? q.schritte[k].text : (q.auftakt ?? `Sprich mit ${q.geber.wer}`), teil,
      sichtbar: fertig || k > 0 || laeuft || erledigt.has(marke(q.id, 0)) || bekannt(quests, q, erledigt),
    }
  })
}

/** Zähler und Ziel eines Schritts für Anzeige und Tagebuch. */
export function schrittStand(q, k, erledigt) {
  const s = q.schritte[k]
  if (erledigt.has(marke(q.id, k + 1))) return { stand: 1, ziel: 1 }
  const n = (ids) => ids.filter((id) => erledigt.has(id)).length
  if (s.rueckkehr) return { stand: 0, ziel: 1 }
  if (s.ids) return { stand: n(s.ids), ziel: s.ziel ?? s.ids.length }
  if (s.punkte) return { stand: n(s.punkte.map((_, i) => marke(q.id, `${k}:${i}`))), ziel: s.ziel ?? s.punkte.length }
  if (s.wellen) {
    const ids = s.wellen.flatMap((w, i) => w.map((_, j) => marke(q.id, `${k}:g${i}_${j}`)))
    return { stand: n(ids), ziel: ids.length }
  }
  if (s.ziele && s.art === 'heimlich') return { stand: n(s.ziele.map((_, i) => marke(q.id, `${k}:z${i}`))), ziel: s.ziele.length }
  return { stand: 0, ziel: 1 }
}

export const STUFEN = ['', 'Leicht', 'Mittel', 'Schwer']
export const STATUS = {
  verborgen: { name: 'Nicht entdeckt', text: 'Die Quest wurde noch nicht gefunden.' },
  offen: { name: 'Verfügbar', text: 'Die Quest kann angenommen werden.' },
  aktiv: { name: 'Aktiv', text: 'Die Quest wird aktuell bearbeitet.' },
  fertig: { name: 'Abgeschlossen', text: 'Alle Missionsziele wurden erfüllt.' },
  fehl: { name: 'Fehlgeschlagen', text: 'Die Quest wurde nicht erfolgreich beendet.' },
}

/** Stand aller Quests eines Gebiets. gemerkt: { id: { s } } aus dem Spielstand. */
export function questStand(quests, gemerkt = {}, erledigt = new Set()) {
  return quests.filter((q) => gilt(q, erledigt)).map((q) => {
    const s = gemerkt[q.id]?.s ?? (bekannt(quests, q, erledigt) ? 'offen' : 'verborgen')
    let schritt = 0
    while (schritt < q.schritte.length && erledigt.has(marke(q.id, schritt + 1))) schritt++
    const teil = s === 'fertig' || schritt >= q.schritte.length ? { stand: 1, ziel: 1 } : schrittStand(q, schritt, erledigt)
    const anteil = s === 'fertig' ? 1 : ['aktiv', 'fehl'].includes(s) ? (schritt + (teil.stand / teil.ziel) * 0.99) / q.schritte.length : 0
    return { q, s, schritt, ...teil, anteil }
  })
}

// ---------- Belohnungen ----------
export const TITEL = {
  falke: 'Auge des Falken',
  fluss: 'Meisterschütze vom Fluss',
  klamm: 'Bezwinger von Eisenklamm',
  moor: 'Bestienjäger',
  tore: 'Meister der fünf Tore',
  valenfurt: 'Meisterschütze von Valenfurt',
  garde: 'Erster der Garde',
  banner: 'Bannerträger der Freiheit',
  schatten: 'Meister der Schatten',
  ehre: 'Hüter der letzten Ehre',
}

/** Verbesserungen für das geheime Versteck. */
export const AUSBAU = {
  balken: { name: 'Eichenbalken', text: 'Der Holzfäller Joris liefert Balken für den Anbau der Werkstatt.' },
  stollen: { name: 'Gestützter Stollen', text: 'Die Bergleute aus der Klamm stützen den Fluchtstollen ab: ein zweiter Ausgang.' },
  lager: { name: 'Vorratslager', text: 'Die Händler von Valenfurt richten den Schuppen für das Vorratslager ein.' },
  kueche: { name: 'Lagerküche', text: 'Hedda schickt Kessel und Vorräte für die Lagerküche.' },
}

export const VERBUENDET = {
  trupp: 'Der Versorgungstrupp von Eisenklamm',
  runa: 'Runas Widerstandskämpfer',
  schilf: 'Der Schilfbund aus dem Nebelmoor',
  kommandant: 'Kommandant Harke aus der Schwarzen Schlucht',
  verbannte: 'Die Verbannten der Königsgarde',
}

const EINHEIT = {
  muenzen: ['Goldmünze', 'Goldmünzen'], traenke: ['Heiltrank', 'Heiltränke'], nebeltraenke: ['Nebeltrank', 'Nebeltränke'], erz: ['Sternenerz', 'Sternenerz'],
  pfeile: ['Holzpfeil', 'Holzpfeile'], schwerpfeile: ['Schwerer Pfeil', 'Schwere Pfeile'], durchpfeile: ['Durchschlagspfeil', 'Durchschlagspfeile'],
  brandpfeile: ['Brandpfeil', 'Brandpfeile'], giftpfeile: ['Giftpfeil', 'Giftpfeile'], seilpfeile: ['Seilpfeil', 'Seilpfeile'], sternpfeile: ['Spezialpfeil', 'Spezialpfeile'],
  kraeuter: ['Heilkraut', 'Heilkräuter'], felle: ['Fell', 'Felle'], holz: ['Holz', 'Holz'], steine: ['Feuerstein', 'Feuersteine'],
}
export const VORRAT_ARTEN = Object.keys(EINHEIT)

/** Belohnung in Worten, eine Zeile je Teil. ausruestung: Namen nachschlagen. */
export function belohnungText(b, ausruestung) {
  const zeilen = [`${b.ep} Erfahrungspunkte`]
  for (const k of VORRAT_ARTEN) if (b[k]) zeilen.push(`${b[k]} ${EINHEIT[k][b[k] === 1 ? 0 : 1]}`)
  for (const id of [].concat(b.ausruestung ?? [])) zeilen.push(ausruestung[id].name)
  if (b.punkte) zeilen.push(b.punkte === 1 ? '1 Fähigkeitspunkt' : `${b.punkte} Fähigkeitspunkte`)
  if (b.rabatt) zeilen.push(`${b.rabatt} % Rabatt bei allen Händlern`)
  if (b.titel) zeilen.push(`Titel „${TITEL[b.titel]}“`)
  if (b.verbuendete) zeilen.push(`Neue Verbündete: ${VERBUENDET[b.verbuendete]}`)
  if (b.versteck) zeilen.push(`Für das Versteck: ${AUSBAU[b.versteck].name}`)
  if (b.karte) zeilen.push('Schatzkarte')
  if (b.haendler) zeilen.push(b.haendler)
  return zeilen
}
