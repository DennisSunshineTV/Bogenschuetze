import { AUSRUESTUNG, wirkung } from './ausruestung.js'
import { BAUARTEN, bogenVon } from './bogen.js'
import { klingeVon } from './klingen.js'
import { AUSGERUHT, ausbauStufe, vorbereitungVon } from './versteck.js'

// Stufen, Fähigkeiten und Verbesserungen. Jede Wirkung ist ein Faktor je Rang, siehe ausruestung.js.
// Zusätzlich (je Rang addiert): leben, heilung, bergen, ausdauer, sammeln, traenke, regen.
// Neue Faktoren: kopf (Kopftreffer), ueberfall (Überraschungsangriffe), tarnung (Sichtweite der Wachen),
// ablenken (Reichweite von Steinen und Pfiffen), block (Ausdauer beim Blocken), ausweichen (Ausdauer beim Ausweichen), jagd (Schaden an Tieren).

/** Vier Fähigkeitsbäume mit je vier Fähigkeiten. stufe: Platz im Baum (1, 3, 5, 7). Wann die Ränge frei werden, sagt stufeFuer. */
export const BAEUME = [
  {
    id: 'bogenschuetze', name: 'Bogenschütze', text: 'Präzise Schüsse aus großer Entfernung', faehigkeiten: [
      { id: 'praezision', name: 'Höhere Präzision', text: 'Der Bogen schwankt und streut je Rang 15 % weniger', stufe: 1, schwanken: 0.85, streuung: 0.85 },
      { id: 'spannung', name: 'Schnellere Pfeilspannung', text: 'Der Bogen ist je Rang 10 % schneller gespannt', stufe: 3, spannen: 1.1 },
      { id: 'reichweite', name: 'Größere Reichweite', text: 'Pfeile fliegen je Rang 6 % schneller: weiter, flacher und mit mehr Wucht', stufe: 5, tempo: 1.06 },
      { id: 'kopfschuss', name: 'Verbesserte Kopftreffer', text: 'Kopftreffer richten je Rang 15 % mehr Schaden an', stufe: 7, kopf: 1.15 },
    ],
  },
  {
    id: 'assassine', name: 'Assassine', text: 'Ungesehen kommen, lautlos gehen', faehigkeiten: [
      { id: 'lautlos', name: 'Lautloses Schleichen', text: 'Deine Schritte sind je Rang 15 % leiser', stufe: 1, schritte: 0.85 },
      { id: 'ueberfall', name: 'Schnellere Überraschungsangriffe', text: 'Überraschungsangriffe treffen je Rang 20 % härter, lautloses Ausschalten geht schneller und aus größerem Abstand', stufe: 3, ueberfall: 1.2 },
      { id: 'verstecken', name: 'Besseres Verstecken', text: 'Wachen sehen dich je Rang 8 % später und durchsuchen Verstecke seltener', stufe: 5, tarnung: 0.92, erkennen: 0.92 },
      { id: 'ablenken', name: 'Gegner leichter ablenken', text: 'Steine und Pfiffe locken Wachen je Rang 25 % weiter her, Steine fliegen schneller nach', stufe: 7, ablenken: 1.25 },
    ],
  },
  {
    id: 'krieger', name: 'Krieger', text: 'Standhalten, wenn es zum Kampf kommt', faehigkeiten: [
      { id: 'leben', name: 'Mehr Lebensenergie', text: 'Je Rang 15 Lebensenergie mehr', stufe: 1, leben: 15 },
      { id: 'schwert', name: 'Stärkere Schwertangriffe', text: 'Nahkampf trifft je Rang 10 % härter', stufe: 3, hieb: 1.1 },
      { id: 'blocken', name: 'Besseres Blocken', text: 'Blocken kostet je Rang 20 % weniger Ausdauer, das Zeitfenster für Konter wird größer', stufe: 5, block: 0.8 },
      { id: 'ausweichen', name: 'Verbesserte Ausweichbewegungen', text: 'Ausweichen kostet je Rang 20 % weniger Ausdauer, trägt weiter und schützt länger', stufe: 7, ausweichen: 0.8 },
    ],
  },
  {
    id: 'ueberleben', name: 'Überlebenskünstler', text: 'Leben von dem, was die Wildnis gibt', faehigkeiten: [
      { id: 'jagen', name: 'Besseres Jagen', text: 'Tiere nehmen je Rang 20 % mehr Schaden und geben öfter ein Fell mehr', stufe: 1, jagd: 1.2 },
      { id: 'sammeln', name: 'Mehr Ressourcen sammeln', text: 'Beute, Truhen, Kisten und Angel geben je Rang mit 25 % Wahrscheinlichkeit von jedem Material eins mehr', stufe: 3, sammeln: 1 },
      { id: 'traenke', name: 'Tränke herstellen', text: 'Am Lagerfeuer brauen: Rang 1 Heiltrank, Rang 2 Nebeltrank, Rang 3 mit weniger Kräutern', stufe: 5, traenke: 1 },
      { id: 'regeneration', name: 'Schnellere Regeneration', text: 'Außerhalb von Kämpfen kehrt die Lebensenergie je Rang schneller und weiter zurück, mit Rang 3 ganz', stufe: 7, regen: 1 },
    ],
  },
]
export const RAENGE = 3
export const TALENTE = BAEUME.flatMap((b) => b.faehigkeiten.map((f) => ({ ...f, baum: b.id, raenge: RAENGE })))
/** Stufe, ab der ein Rang einer Fähigkeit gelernt werden kann. rang zählt ab 1. */
/** Erster Rang ab Stufe 1, 5, 9 oder 13, jeder weitere zehn Stufen später: zuletzt ab Stufe 33. */
export const stufeFuer = (t, rang) => 1 + (t.stufe - 1) * 2 + (rang - 1) * 10
/** Ein Rang kostet so viele Punkte, wie er zählt: Rang 1 einen, Rang 2 zwei, Rang 3 drei. Alles zusammen 96. */
export const kostet = (rang) => rang
const ausgegeben = (talente) => Object.values(talente).reduce((a, r) => a + (r * (r + 1)) / 2, 0)
/** Fähigkeitspunkte je Stufe. */
export const PUNKTE_JE_STUFE = 2

/** Die zehn Talente der ersten Fassung, übertragen auf die Fähigkeitsbäume. Ohne Gegenstück kommen die Punkte zurück. */
const ALT = { hand: 'praezision', sehne: 'spannung', klinge: 'schwert', zaeh: 'leben', sohlen: 'lautlos', schatten: 'verstecken' }
export function wandleTalente(talente = {}) {
  const neu = {}
  for (const [id, rang] of Object.entries(talente)) {
    const ziel = TALENTE.some((t) => t.id === id) ? id : ALT[id]
    if (ziel) neu[ziel] = Math.min(RAENGE, (neu[ziel] ?? 0) + rang)
  }
  return neu
}

/** Ob Lorian den nächsten Rang lernen kann. grund: warum nicht. */
export function lernbar(s, t) {
  const rang = s.talente[t.id] ?? 0
  if (rang >= t.raenge) return { ok: false, grund: 'Gemeistert' }
  const ab = stufeFuer(t, rang + 1)
  if (stufeVon(s.ep) < ab) return { ok: false, grund: `Ab Stufe ${ab}`, ab }
  const k = kostet(rang + 1)
  if (freiePunkte(s) < k) return { ok: false, grund: k === 1 ? 'Kein Punkt frei' : `Braucht ${k} Punkte`, kosten: k }
  return { ok: true }
}

/** Fähigkeiten, deren nächster Rang mit genau dieser Stufe frei wird. */
export const neuAb = (stufe, talente = {}) => TALENTE.filter((t) => (talente[t.id] ?? 0) < t.raenge && stufeFuer(t, (talente[t.id] ?? 0) + 1) === stufe)

/** Herausforderungen: einmalige Erfahrung, wenn der Zähler das Ziel erreicht. */
const ALLE_HERAUSFORDERUNGEN = [
  { id: 'kopf', name: 'Scharfes Auge', text: '15 Kopftreffer mit Pfeil oder Bolzen', ziel: 15, ep: 150 },
  { id: 'weit', name: 'Weitschütze', text: 'Einen Gegner aus 50 Metern oder mehr treffen', ziel: 1, ep: 100 },
  { id: 'lautlos', name: 'Unsichtbare Hand', text: '10 Gegner lautlos ausschalten', ziel: 10, ep: 150 },
  { id: 'oben', name: 'Raubvogel', text: '3 Gegner von oben überraschen', ziel: 3, ep: 100 },
  { id: 'konter', name: 'Eiserne Deckung', text: '10 Angriffe kontern', ziel: 10, ep: 120 },
  { id: 'jagd', name: 'Jäger der Wälder', text: '15 Tiere erlegen', ziel: 15, ep: 120 },
  { id: 'grosswild', name: 'Großwild', text: 'Einen Bären oder die Moorbestie erlegen', ziel: 1, ep: 150 },
  { id: 'truhen', name: 'Schatzsucher', text: '10 versteckte Truhen öffnen', ziel: 10, ep: 150 },
  { id: 'trank', name: 'Kräuterkundiger', text: '3 Tränke am Lagerfeuer brauen', ziel: 3, ep: 80 },
  { id: 'orte', name: 'Weltenbummler', text: '40 Orte entdecken', ziel: 40, ep: 200 },
  { id: 'elemente', name: 'Feuer und Gift', text: '10 Gegner mit Brand- oder Giftpfeilen treffen', ziel: 10, ep: 100 },
  { id: 'seil', name: 'Seiltänzer', text: '3 Seile an Hochsitzen spannen', ziel: 3, ep: 80 },
  { id: 'boss', name: 'Bezwinger', text: '5 Anführer besiegen', ziel: 5, ep: 200 },
  { id: 'besiegt', name: 'Schrecken der Soldaten', text: '100 Gegner besiegen', ziel: 100, ep: 200 },
  { id: 'fische', name: 'Geduldiger Angler', text: '10 Fische angeln', ziel: 10, ep: 80 },
  { id: 'almosen', name: 'Offene Hand', text: '5 Bettlern eine Münze geben', ziel: 5, ep: 60 },
  { id: 'leichen', name: 'Spurlos', text: '5 Besiegte wegschaffen', ziel: 5, ep: 100 },
  { id: 'kisten', name: 'Kistenbrecher', text: '20 Kisten, Fässer oder Krüge zerschlagen', ziel: 20, ep: 60 },
  { id: 'quests', name: 'Helfer in der Not', text: '15 Nebenquests abschließen', ziel: 15, ep: 200 },
  { id: 'handwerk', name: 'Pfeilmacher', text: '50 Pfeile oder Bolzen am Lagerfeuer fertigen', ziel: 50, ep: 100 },
  { id: 'kopfweit', name: 'Meisterschütze', text: '5 Kopftreffer aus 40 Metern oder mehr', ziel: 5, ep: 150 },
  { id: 'stein', name: 'Steinewerfer', text: '3 Wachen mit einem Stein treffen', ziel: 3, ep: 80 },
  { id: 'verstecken', name: 'Unsichtbar', text: '10 Mal in einem Versteck verschwinden', ziel: 10, ep: 60 },
  { id: 'kraeuter', name: 'Heilkundig', text: '20 Heilkräuter verwenden', ziel: 20, ep: 80 },
  { id: 'trinken', name: 'Trankkenner', text: '10 Heil- oder Nebeltränke trinken', ziel: 10, ep: 80 },
  { id: 'ausweichen', name: 'Flink wie ein Fuchs', text: '50 Mal ausweichen', ziel: 50, ep: 60 },
  { id: 'wucht', name: 'Wuchthieb', text: '25 Gegner mit schweren Hieben treffen', ziel: 25, ep: 100 },
  { id: 'muenzen', name: 'Wohlhabend', text: '1000 Münzen einnehmen', ziel: 1000, ep: 150 },
  { id: 'kaufen', name: 'Guter Kunde', text: '10 Dinge bei Händlern kaufen', ziel: 10, ep: 60 },
  { id: 'schmied', name: 'Meisterhand', text: '6 Verbesserungen beim Schmied', ziel: 6, ep: 120 },
  // ---------- Seite 2 ----------
  { id: 'stufe', name: 'Erfahren', text: 'Stufe 10 erreichen', ziel: 10, ep: 200 },
  { id: 'raenge', name: 'Gelehrig', text: '20 Fähigkeitsränge lernen', ziel: 20, ep: 150 },
  { id: 'meister', name: 'Meister seines Fachs', text: 'Eine Fähigkeit auf Rang 3 bringen', ziel: 1, ep: 100 },
  { id: 'vielseitig', name: 'Vielseitig', text: 'In allen vier Bäumen etwas lernen', ziel: 4, ep: 120 },
  { id: 'haupt', name: 'Held von Avaron', text: '15 Hauptquests abschließen', ziel: 15, ep: 250 },
  { id: 'chronik', name: 'Chronist', text: '5 Seiten der Chronik von Avaron finden', ziel: 5, ep: 150 },
  { id: 'wolf', name: 'Wolfsjäger', text: '10 Wölfe erlegen', ziel: 10, ep: 100 },
  { id: 'hirsch', name: 'Pirschgänger', text: '5 Hirsche erlegen', ziel: 5, ep: 80 },
  { id: 'eber', name: 'Keilerjagd', text: '5 Wildschweine erlegen', ziel: 5, ep: 80 },
  { id: 'ritter', name: 'Ritterschlag', text: '5 Ritter besiegen', ziel: 5, ep: 150 },
  { id: 'soeldner', name: 'Söldnerschreck', text: '10 Söldner besiegen', ziel: 10, ep: 120 },
  { id: 'bandit', name: 'Banditenplage', text: '15 Banditen besiegen', ziel: 15, ep: 100 },
  { id: 'hauptmann', name: 'Ohne Befehl', text: '3 Hauptleute besiegen', ziel: 3, ep: 120 },
  { id: 'durch', name: 'Durchschlagend', text: '10 Treffer mit Durchschlagspfeilen', ziel: 10, ep: 80 },
  { id: 'schwer', name: 'Schweres Geschoss', text: '10 Treffer mit schweren Pfeilen', ziel: 10, ep: 80 },
  { id: 'fessel', name: 'Fesselkünstler', text: '5 Gegner mit Seilpfeilen fesseln', ziel: 5, ep: 100 },
  { id: 'stern', name: 'Sternenfeuer', text: '3 Spezialpfeile ins Ziel bringen', ziel: 3, ep: 100 },
  { id: 'bolzen', name: 'Armbrustschütze', text: '15 Treffer mit Bolzen', ziel: 15, ep: 100 },
  { id: 'hinterhalt', name: 'Aus dem Schatten', text: '20 Überraschungsangriffe im Nahkampf', ziel: 20, ep: 120 },
  { id: 'folge', name: 'Dreierschlag', text: '15 Mal mit dem dritten Hieb einer Folge treffen', ziel: 15, ep: 80 },
  { id: 'aufsammeln', name: 'Sparsam', text: '50 verschossene Pfeile wieder aufsammeln', ziel: 50, ep: 80 },
  { id: 'pluendern', name: 'Plünderer', text: '50 Besiegte oder Tiere durchsuchen', ziel: 50, ep: 100 },
  { id: 'plausch', name: 'Gesprächig', text: '30 Mal mit Bewohnern sprechen', ziel: 30, ep: 80 },
  { id: 'versorgt', name: 'In guten Händen', text: '3 Mal von Elara versorgen lassen', ziel: 3, ep: 60 },
  { id: 'nacht', name: 'Nachtwanderer', text: '5 Stunden Spielzeit nachts unterwegs', ziel: 5, ep: 100 },
  { id: 'weg', name: 'Wanderer', text: '10 000 Meter zu Fuß zurücklegen', ziel: 10000, ep: 150 },
  { id: 'scheiben', name: 'Zielübung', text: '5 Übungsscheiben treffen', ziel: 5, ep: 60 },
  { id: 'titel', name: 'Titelträger', text: '5 Titel erringen', ziel: 5, ep: 150 },
  { id: 'ausgeben', name: 'Großzügig', text: '500 Münzen ausgeben', ziel: 500, ep: 100 },
  { id: 'waffen', name: 'Waffensammler', text: '8 Waffen besitzen', ziel: 8, ep: 120 },
  // ---------- Weitere, damit jede Gruppe 16 hat. zaehlt: Zähler einer anderen Herausforderung ----------
  // Stufe & Können
  { id: 'stufe2', zaehlt: 'stufe', name: 'Erster Aufstieg', text: 'Stufe 2 erreichen', ziel: 2, ep: 30 },
  { id: 'stufe5', zaehlt: 'stufe', name: 'Lehrling', text: 'Stufe 5 erreichen', ziel: 5, ep: 80 },
  { id: 'stufe15', zaehlt: 'stufe', name: 'Geselle', text: 'Stufe 15 erreichen', ziel: 15, ep: 250 },
  { id: 'stufe20', zaehlt: 'stufe', name: 'Waldläufer', text: 'Stufe 20 erreichen', ziel: 20, ep: 300 },
  { id: 'stufe25', zaehlt: 'stufe', name: 'Schütze', text: 'Stufe 25 erreichen', ziel: 25, ep: 350 },
  { id: 'stufe30', zaehlt: 'stufe', name: 'Kundschafter', text: 'Stufe 30 erreichen', ziel: 30, ep: 400 },
  { id: 'stufe35', zaehlt: 'stufe', name: 'Veteran', text: 'Stufe 35 erreichen', ziel: 35, ep: 450 },
  { id: 'stufe40', zaehlt: 'stufe', name: 'Hauptmann der Wälder', text: 'Stufe 40 erreichen', ziel: 40, ep: 500 },
  { id: 'stufe45', zaehlt: 'stufe', name: 'Lebende Legende', text: 'Stufe 45 erreichen', ziel: 45, ep: 600 },
  { id: 'stufe50', zaehlt: 'stufe', name: 'Schatten von Valenfurt', text: 'Höchststufe 50 erreichen', ziel: 50, ep: 1000 },
  { id: 'besiegt250', zaehlt: 'besiegt', name: 'Geißel der Heere', text: '250 Gegner besiegen', ziel: 250, ep: 350 },
  { id: 'lautlos30', zaehlt: 'lautlos', name: 'Schattenklinge', text: '30 Gegner lautlos ausschalten', ziel: 30, ep: 250 },
  { id: 'konter30', zaehlt: 'konter', name: 'Unerschütterlich', text: '30 Angriffe kontern', ziel: 30, ep: 200 },
  { id: 'ausweichen200', zaehlt: 'ausweichen', name: 'Windhauch', text: '200 Mal ausweichen', ziel: 200, ep: 150 },
  { id: 'treffer500', zaehlt: 'treffer', name: 'Pfeilhagel', text: '500 Treffer mit Pfeil oder Bolzen an Gegnern', ziel: 500, ep: 350 },
  { id: 'kopf100', zaehlt: 'kopf', name: 'Falkenblick', text: '100 Kopftreffer mit Pfeil oder Bolzen', ziel: 100, ep: 400 },
  { id: 'kopfweit15', zaehlt: 'kopfweit', name: 'Unfehlbar', text: '15 Kopftreffer aus 40 Metern oder mehr', ziel: 15, ep: 300 },
  { id: 'aufsammeln200', zaehlt: 'aufsammeln', name: 'Nichts verschwenden', text: '200 verschossene Pfeile wieder aufsammeln', ziel: 200, ep: 150 },
  { id: 'jagd100', zaehlt: 'jagd', name: 'Herr der Wildnis', text: '100 Tiere erlegen', ziel: 100, ep: 350 },
  { id: 'tierkopf30', zaehlt: 'tierkopf', name: 'Sauberer Schuss', text: '30 Tiere mit einem Kopftreffer treffen', ziel: 30, ep: 200 },
  { id: 'felle100', zaehlt: 'felle', name: 'Fellhändler', text: '100 Felle sammeln', ziel: 100, ep: 200 },
  { id: 'fische50', zaehlt: 'fische', name: 'Meisterangler', text: '50 Fische angeln', ziel: 50, ep: 200 },
  { id: 'muenzen10000', zaehlt: 'muenzen', name: 'Goldader', text: '10 000 Münzen einnehmen', ziel: 10000, ep: 300 },
  { id: 'besitz1500', zaehlt: 'besitz', name: 'Schatzkammer', text: '1500 Münzen auf einmal besitzen', ziel: 1500, ep: 250 },
  { id: 'kaufen75', zaehlt: 'kaufen', name: 'Bester Kunde', text: '75 Dinge bei Händlern kaufen', ziel: 75, ep: 200 },
  { id: 'pluendern150', zaehlt: 'pluendern', name: 'Aasgeier', text: '150 Besiegte oder Tiere durchsuchen', ziel: 150, ep: 200 },
  { id: 'nacht20', zaehlt: 'nacht', name: 'Kind der Nacht', text: '20 Stunden Spielzeit nachts unterwegs', ziel: 20, ep: 250 },
  { id: 'kisten100', zaehlt: 'kisten', name: 'Zerstörungswut', text: '100 Kisten, Fässer oder Krüge zerschlagen', ziel: 100, ep: 150 },
  { id: 'plausch100', zaehlt: 'plausch', name: 'Bekanntes Gesicht', text: '100 Mal mit Bewohnern sprechen', ziel: 100, ep: 150 },
  { id: 'verstecken50', zaehlt: 'verstecken', name: 'Schattengänger', text: '50 Mal in einem Versteck verschwinden', ziel: 50, ep: 150 },
  { id: 'handwerk500', zaehlt: 'handwerk', name: 'Pfeilmeister', text: '500 Pfeile oder Bolzen am Lagerfeuer fertigen', ziel: 500, ep: 350 },
  { id: 'trank25', zaehlt: 'trank', name: 'Trankmeister', text: '25 Tränke am Lagerfeuer brauen', ziel: 25, ep: 250 },
  { id: 'kraeuter60', zaehlt: 'kraeuter', name: 'Kräutermeister', text: '60 Heilkräuter verwenden', ziel: 60, ep: 150 },
  { id: 'holz100', zaehlt: 'holz', name: 'Holzfäller', text: '100 Holz sammeln', ziel: 100, ep: 150 },
  { id: 'raenge5', zaehlt: 'raenge', name: 'Erste Schritte', text: '5 Fähigkeitsränge lernen', ziel: 5, ep: 60 },
  { id: 'raenge10', zaehlt: 'raenge', name: 'Fleißig', text: '10 Fähigkeitsränge lernen', ziel: 10, ep: 100 },
  { id: 'meister3', zaehlt: 'meister', name: 'Großmeister', text: '3 Fähigkeiten auf Rang 3 bringen', ziel: 3, ep: 200 },
  { id: 'baum_bogenschuetze', name: 'Pfad des Bogenschützen', text: 'Alle vier Fähigkeiten des Bogenschützen lernen', ziel: 4, ep: 150 },
  { id: 'baum_assassine', name: 'Pfad des Assassinen', text: 'Alle vier Fähigkeiten des Assassinen lernen', ziel: 4, ep: 150 },
  { id: 'baum_krieger', name: 'Pfad des Kriegers', text: 'Alle vier Fähigkeiten des Kriegers lernen', ziel: 4, ep: 150 },
  { id: 'baum_ueberleben', name: 'Pfad des Überlebenden', text: 'Alle vier Fähigkeiten des Überlebenskünstlers lernen', ziel: 4, ep: 150 },
  { id: 'ep', name: 'Erfahrungsschatz', text: '5000 Erfahrung sammeln', ziel: 5000, ep: 200 },
  { id: 'titel2', zaehlt: 'titel', name: 'Ruhmreich', text: '2 Titel erringen', ziel: 2, ep: 80 },
  // Gegner
  { id: 'besiegt25', zaehlt: 'besiegt', name: 'Kämpfer', text: '25 Gegner besiegen', ziel: 25, ep: 80 },
  { id: 'wache', name: 'Wachablösung', text: '10 Wachen besiegen', ziel: 10, ep: 100 },
  // Fernkampf
  { id: 'kopf50', zaehlt: 'kopf', name: 'Adlerauge', text: '50 Kopftreffer mit Pfeil oder Bolzen', ziel: 50, ep: 250 },
  { id: 'treffer', name: 'Treffsicher', text: '200 Treffer mit Pfeil oder Bolzen an Gegnern', ziel: 200, ep: 200 },
  { id: 'weit70', name: 'Fernschuss', text: 'Einen Gegner aus 70 Metern oder mehr treffen', ziel: 1, ep: 150 },
  { id: 'brand', name: 'Feuerpfeil', text: '10 Treffer mit Brandpfeilen', ziel: 10, ep: 80 },
  { id: 'gift', name: 'Giftpfeil', text: '10 Treffer mit Giftpfeilen', ziel: 10, ep: 80 },
  // Tiere
  { id: 'jagd50', zaehlt: 'jagd', name: 'Meisterjäger', text: '50 Tiere erlegen', ziel: 50, ep: 200 },
  { id: 'wolf25', zaehlt: 'wolf', name: 'Rudelbrecher', text: '25 Wölfe erlegen', ziel: 25, ep: 150 },
  { id: 'hirsch15', zaehlt: 'hirsch', name: 'Hirschkönig', text: '15 Hirsche erlegen', ziel: 15, ep: 120 },
  { id: 'baer', name: 'Bärentöter', text: '3 Bären erlegen', ziel: 3, ep: 150 },
  { id: 'moorbestie', name: 'Bestie des Moors', text: 'Die Moorbestie erlegen', ziel: 1, ep: 150 },
  { id: 'echse', name: 'Echsenjäger', text: '5 Moorechsen erlegen', ziel: 5, ep: 100 },
  { id: 'tierkopf', name: 'Blattschuss', text: '10 Tiere mit einem Kopftreffer treffen', ziel: 10, ep: 100 },
  { id: 'ausnehmen', name: 'Waidmann', text: '20 erlegte Tiere ausnehmen', ziel: 20, ep: 80 },
  { id: 'felle', name: 'Kürschner', text: '30 Felle sammeln', ziel: 30, ep: 100 },
  { id: 'fische25', zaehlt: 'fische', name: 'Fischer vom Fluss', text: '25 Fische angeln', ziel: 25, ep: 120 },
  // Münzen & Besitz
  { id: 'muenzen5000', zaehlt: 'muenzen', name: 'Reich', text: '5000 Münzen einnehmen', ziel: 5000, ep: 250 },
  { id: 'besitz', name: 'Prall gefüllt', text: '500 Münzen auf einmal besitzen', ziel: 500, ep: 150 },
  { id: 'ausgeben2000', zaehlt: 'ausgeben', name: 'Verschwender', text: '2000 Münzen ausgeben', ziel: 2000, ep: 200 },
  { id: 'kaufen30', zaehlt: 'kaufen', name: 'Stammkunde', text: '30 Dinge bei Händlern kaufen', ziel: 30, ep: 120 },
  { id: 'verkaufen', name: 'Händlerblut', text: '20 Dinge an Händler verkaufen', ziel: 20, ep: 80 },
  { id: 'rabatt', name: 'Gern gesehen', text: '20 % Rabatt bei Händlern erhalten', ziel: 20, ep: 120 },
  { id: 'schmied12', zaehlt: 'schmied', name: 'Vollendet', text: 'Alle 12 Verbesserungen beim Schmied', ziel: 12, ep: 250 },
  { id: 'waffen12', zaehlt: 'waffen', name: 'Waffenkammer', text: '12 Waffen besitzen', ziel: 12, ep: 200 },
  { id: 'ausruestung', name: 'Gut gerüstet', text: '20 Ausrüstungsstücke besitzen', ziel: 20, ep: 150 },
  // Erkunden
  { id: 'orte60', zaehlt: 'orte', name: 'Kartograf', text: '60 Orte entdecken', ziel: 60, ep: 250 },
  { id: 'weg50000', zaehlt: 'weg', name: 'Weitgereist', text: '50 000 Meter zu Fuß zurücklegen', ziel: 50000, ep: 250 },
  { id: 'truhen_alle', name: 'Truhenknacker', text: '50 Truhen öffnen', ziel: 50, ep: 150 },
  // Handwerk
  { id: 'handwerk200', zaehlt: 'handwerk', name: 'Pfeilschmied', text: '200 Pfeile oder Bolzen am Lagerfeuer fertigen', ziel: 200, ep: 200 },
  { id: 'trank10', zaehlt: 'trank', name: 'Alchemist', text: '10 Tränke am Lagerfeuer brauen', ziel: 10, ep: 150 },
  { id: 'fertig_heiltrank', name: 'Heiler', text: '5 Heiltränke brauen', ziel: 5, ep: 100 },
  { id: 'fertig_nebeltrank', name: 'Nebelmacher', text: '5 Nebeltränke brauen', ziel: 5, ep: 100 },
  { id: 'fertig_brand', name: 'Feuermacher', text: '15 Brandpfeile fertigen', ziel: 15, ep: 80 },
  { id: 'fertig_gift', name: 'Giftküche', text: '15 Giftpfeile fertigen', ziel: 15, ep: 80 },
  { id: 'fertig_schwer', name: 'Grobschmied', text: '15 schwere Pfeile fertigen', ziel: 15, ep: 80 },
  { id: 'fertig_durch', name: 'Spitzenmacher', text: '10 Durchschlagspfeile fertigen', ziel: 10, ep: 80 },
  { id: 'fertig_seil', name: 'Seiler', text: '5 Seilpfeile fertigen', ziel: 5, ep: 80 },
  { id: 'fertig_bolzen', name: 'Bolzenmacher', text: '20 Bolzen fertigen', ziel: 20, ep: 80 },
  { id: 'fertig_koecher', name: 'Großer Köcher', text: 'Den Köcher am Lagerfeuer vergrößern', ziel: 1, ep: 60 },
  { id: 'holz', name: 'Holzsammler', text: '30 Holz sammeln', ziel: 30, ep: 60 },
]
/** Gruppen der Herausforderungen. Innerhalb einer Gruppe stehen zusammengehörige nebeneinander, jeweils aufsteigend. */
export const GRUPPEN = [
  { id: 'stufe', name: 'Stufe & Können', ids: ['stufe2', 'stufe5', 'stufe', 'stufe15', 'stufe20', 'stufe25', 'stufe30', 'stufe35', 'stufe40', 'stufe45', 'stufe50', 'ep', 'raenge5', 'raenge10', 'raenge', 'meister', 'meister3', 'vielseitig', 'baum_bogenschuetze', 'baum_assassine', 'baum_krieger', 'baum_ueberleben', 'titel2', 'titel'] },
  { id: 'gegner', name: 'Gegner', ids: ['besiegt25', 'besiegt', 'besiegt250', 'wache', 'bandit', 'soeldner', 'hauptmann', 'ritter', 'boss', 'lautlos', 'lautlos30', 'leichen', 'oben', 'hinterhalt', 'konter', 'konter30', 'ausweichen', 'ausweichen200', 'folge', 'wucht'] },
  { id: 'fern', name: 'Fernkampf', ids: ['treffer', 'treffer500', 'kopf', 'kopf50', 'kopf100', 'kopfweit', 'kopfweit15', 'weit', 'weit70', 'elemente', 'brand', 'gift', 'schwer', 'durch', 'fessel', 'seil', 'stern', 'bolzen', 'aufsammeln', 'aufsammeln200'] },
  { id: 'tiere', name: 'Tiere', ids: ['jagd', 'jagd50', 'jagd100', 'wolf', 'wolf25', 'hirsch', 'hirsch15', 'eber', 'echse', 'baer', 'moorbestie', 'grosswild', 'tierkopf', 'tierkopf30', 'ausnehmen', 'felle', 'felle100', 'fische', 'fische25', 'fische50'] },
  { id: 'muenzen', name: 'Münzen & Besitz', ids: ['muenzen', 'muenzen5000', 'muenzen10000', 'besitz', 'besitz1500', 'ausgeben', 'ausgeben2000', 'kaufen', 'verkaufen', 'kaufen30', 'kaufen75', 'rabatt', 'almosen', 'pluendern', 'pluendern150', 'schmied', 'schmied12', 'waffen', 'waffen12', 'ausruestung'] },
  { id: 'erkunden', name: 'Erkunden', ids: ['orte', 'orte60', 'weg', 'weg50000', 'nacht', 'nacht20', 'truhen', 'truhen_alle', 'kisten', 'kisten100', 'chronik', 'quests', 'haupt', 'plausch', 'plausch100', 'versorgt', 'scheiben', 'verstecken', 'verstecken50', 'stein'] },
  { id: 'handwerk', name: 'Handwerk', ids: ['handwerk', 'handwerk200', 'handwerk500', 'fertig_brand', 'fertig_gift', 'fertig_schwer', 'fertig_durch', 'fertig_seil', 'fertig_bolzen', 'fertig_koecher', 'trank', 'trank10', 'trank25', 'fertig_heiltrank', 'fertig_nebeltrank', 'trinken', 'kraeuter', 'kraeuter60', 'holz', 'holz100'] },
]
/** Alle Herausforderungen, nach Gruppen sortiert. gruppe: id aus GRUPPEN. */
export const HERAUSFORDERUNGEN = GRUPPEN.flatMap((g) => g.ids.map((id) => ({ ...ALLE_HERAUSFORDERUNGEN.find((h) => h.id === id), gruppe: g.id })))
/** Seiten im Können-Fenster unter „Alle“: je zwei ganze Gruppen. */
export const SEITEN = GRUPPEN.reduce((s, g, i) => (i % 2 ? s[s.length - 1].push(g.id) : s.push([g.id]), s), [])
/** Der Zähler einer Herausforderung. Stufen desselben Ziels teilen sich einen. */
export const zaehlerVon = (h) => h.zaehlt ?? h.id

export const VERBESSERUNGEN = [
  { id: 'bogen', name: 'Bogen', text: 'Pfeile treffen 6 % härter', material: 'holz', pfeil: 1.06 },
  { id: 'schwert', name: 'Klinge', text: 'Nahkampf trifft 8 % härter', material: 'steine', hieb: 1.08 },
  { id: 'ruestung', name: 'Rüstung', text: 'Treffer schaden 5 % weniger', material: 'felle', schutz: 0.95 },
]
export const VERBESSERUNG_MAX = 4
/** Die vierte Stufe braucht Sternenerz, das es nur in Nebenquests gibt. */
export const verbesserungsPreis = (rang, v) => ({ muenzen: [25, 50, 90, 140][rang], material: rang === 3 ? 1 : rang + 2, art: rang === 3 ? 'erz' : v.material })

/** Erfahrung, die man für eine Stufe insgesamt braucht. */
/** Höchste Stufe. Erfahrung darüber hinaus zählt weiter, etwa für Herausforderungen. */
export const MAX_STUFE = 50
/** Erfahrung, ab der eine Stufe erreicht ist: Stufe 2 bei 310, Stufe 6 bei 1750, Stufe 10 bei 3510, Stufe 30 bei 17 110, Stufe 50 bei 38 710.
 * Die ersten Stufen kosten bewusst schon einiges, damit man im Schnitt etwa fünf Stufen je Kapitel aufsteigt.
 * Im ganzen Spiel gibt es etwa 42 000: Quests 13 000, Herausforderungen 23 000, der Rest aus Kämpfen, Jagd und Truhen. */
export const epFuer = (stufe) => 10 * (stufe - 1) * (stufe + 29)
export const stufeVon = (ep) => Math.min(MAX_STUFE, Math.max(1, Math.floor(Math.sqrt(225 + Math.max(0, ep) / 10) - 14 + 1e-9)))
/** Fortschritt zur nächsten Stufe, 0 bis 1. Auf der Höchststufe 1. */
export const anteil = (ep) => {
  const s = stufeVon(ep)
  return s >= MAX_STUFE ? 1 : (ep - epFuer(s)) / (epFuer(s + 1) - epFuer(s))
}
export const freiePunkte = (s) => Math.max(0, (stufeVon(s.ep) - 1) * PUNKTE_JE_STUFE + (s.bonuspunkte ?? 0) - ausgegeben(s.talente))

const ADDIERT = ['leben', 'heilung', 'bergen', 'ausdauer', 'sammeln', 'traenke', 'regen']

/** Alle Wirkungen zusammen: Ausrüstung, Talente und Verbesserungen. */
export function gesamtwirkung(s) {
  const bogen = bogenVon(s)
  const w = { ...wirkung(s.ausruestung, bogen, klingeVon(s), s.angelegt), kopf: 1, ueberfall: 1, tarnung: 1, ablenken: 1, block: 1, ausweichen: 1, jagd: 1, ...Object.fromEntries(ADDIERT.map((k) => [k, 0])) }
  const dazu = (quelle, rang) => {
    for (const k of Object.keys(w)) {
      if (!quelle[k]) continue
      if (ADDIERT.includes(k)) w[k] += quelle[k] * rang
      else w[k] *= quelle[k] ** rang
    }
  }
  dazu(BAUARTEN[AUSRUESTUNG[bogen].bauart], 1)
  for (const t of TALENTE) dazu(t, s.talente[t.id] ?? 0)
  for (const v of VERBESSERUNGEN) dazu(v, s.verbessert[v.id] ?? 0)
  // Aus dem Versteck: die Vorbereitung für die nächste Mission und die Nacht in der Schlafkammer
  const plan = vorbereitungVon(s.vorbereitung)
  if (plan) dazu(plan, 1)
  if (istAusgeruht(s)) w.leben += AUSGERUHT.leben[ausbauStufe(s, 'schlafkammer')]
  return w
}

/** Hat Lorian in der Schlafkammer des Verstecks geschlafen, und wirkt das noch? */
export const istAusgeruht = (s) => (s.gesamtzeit ?? 0) < (s.ausgeruhtBis ?? 0)
