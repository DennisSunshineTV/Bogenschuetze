import { useState } from 'react'
import { PFEILE } from '../charakter/bogen.js'

// Je Reiter: Überschriften der Spalten und Zeilen [Name, Beschreibung, Rat]
const REITER = [
  {
    id: 'gegner', name: 'Gegner', spalten: ['Gruppe', 'Verhalten', 'Was hilft'],
    zeilen: [
      ['Königliche Soldaten', 'Rücken gemeinsam vor. Schildträger gehen hinter dem Schild, wenn du zielst.', 'Schwere Angriffe brechen den Schild, Durchschlagspfeile gehen hindurch. Wenn du weit genug fliehst, kehren viele auf ihren Posten zurück.'],
      ['Bogenschützen', 'Halten Abstand und wechseln nach dem Schuss oft den Platz.', 'Hinter Deckung näher heran. Im Nahkampf sind sie schwach.'],
      ['Banditen', 'Lauern geduckt im Hinterhalt, greifen von der Seite an und fliehen, wenn es schlecht steht.', 'Behalte alle zugleich im Auge. Ohne Anführer verlieren sie schnell den Mut.'],
      ['Söldner', 'Täuschen Hiebe an, schlagen nach und springen zur Seite, wenn du zu lange zielst.', 'Schieß schnell oder während sie zuschlagen. Senke die Deckung nicht zu früh.'],
      ['Ritter', 'Schwer gepanzert. Leichte Treffer bringen sie nicht aus dem Tritt.', 'Sie sehen schlecht und drehen sich langsam: Geh um sie herum. Durchschlagspfeile, Kopftreffer, Äxte und schwere Angriffe wirken.'],
      ['Späher', 'Sehen weiter, erkennen dich doppelt so schnell und rufen mit dem Horn Verstärkung.', 'Zuerst ausschalten, am besten bevor das Horn erklingt.'],
      ['Hauptleute', 'Geben Befehle und lassen Schützen gleichzeitig schießen.', 'Fallen sie, weichen ihre Leute für einen Moment zurück.'],
      ['Malrecs Elite', 'Kämpft wie Söldner, trägt aber schwarze Rüstung.', 'Kontern macht sie wehrlos. Achte auf Schützen in ihrer Nähe.'],
      ['Spione', 'Mischen sich unter die Leute und mustern jeden, der ihnen zu nahe kommt.', 'Abstand halten und nicht lange stehen bleiben.'],
    ],
  },
  {
    id: 'kampf', name: 'Kampf', spalten: ['Thema', 'So geht es'],
    zeilen: [
      ['Weißes Aufblitzen', 'Ein normaler Hieb. Du kannst ihn mit V blocken, kontern oder ihm mit X ausweichen.'],
      ['Rotes Aufblitzen', 'Ein schwerer Hieb. Er durchbricht jede Deckung, hier hilft nur Ausweichen.'],
      ['Kontern', 'Hebe die Deckung erst im letzten Moment. Der Gegner taumelt, nimmt mehr Schaden, und du gewinnst Ausdauer zurück.'],
      ['Deckung', 'Schützt nur nach vorn. Treffer in den Rücken tun besonders weh.'],
      ['Ausdauer', 'Hiebe, Blocken und Ausweichen kosten Kraft. Der gelbe Balken füllt sich, wenn du kurz wartest.'],
      ['Schwerer Angriff', 'Linke Maustaste halten oder F. Bricht Schilde und Paraden.'],
      ['Waffenwahl', 'Dolche töten aus dem Hinterhalt, Langschwerter treffen mehrere Gegner, Äxte brechen Schilde und Rüstungen.'],
      ['Umzingelt', 'Meist greifen höchstens zwei Gegner zugleich an. Die anderen versuchen, in deinen Rücken zu kommen.'],
    ],
  },
  {
    id: 'schleichen', name: 'Schleichen', spalten: ['Thema', 'So geht es'],
    zeilen: [
      ['Auge', 'Zeigt, wie gut man dich sieht. Ducken, Schatten, Büsche und Mauern machen dich schwerer sichtbar.'],
      ['Beobachten', 'Sieh einen Gegner geduckt oder beim Zielen kurz an. Er bleibt eine Minute markiert, auch hinter Wänden.'],
      ['Alarm', 'Eine Wache braucht einen Moment, um zu rufen. Schaltest du sie vorher aus, bleibt es still.'],
      ['Ablenken', 'Wirf mit T einen Stein oder pfeife mit N. Meist sehen nur die nächsten Wachen nach.'],
      ['Schlafende', 'Ein Z zeigt sie an. Schleiche vorbei, denn Lärm und Rennen wecken sie.'],
      ['Mithören', 'Wachen reden miteinander. In der Nähe verstehst du sie und erfährst manchmal Nützliches.'],
      ['Spuren', 'Leichen, Blut, offene Truhen und Türen machen Wachen misstrauisch. Schaffe Leichen weg und schließe Truhen wieder.'],
      ['Verfolgt', 'Der Kompass zeigt grün das nächste Versteck oder die nächste Leiter. Verstecke dich erst, wenn niemand zusieht.'],
      ['Von oben', 'Von Dächern und Mauern kannst du ahnungslose Gegner überraschen.'],
    ],
  },
  {
    id: 'pfeile', name: 'Pfeile', spalten: ['Pfeil', 'Wirkung'],
    zeilen: Object.values(PFEILE).map((p) => [p.name, `${p.text}.`]),
  },
  {
    id: 'quests', name: 'Quests', spalten: ['Thema', 'Gut zu wissen'],
    zeilen: [
      ['Tagebuch', 'Mit J öffnest du es jederzeit. Jedes Kapitel hat drei Hauptquests und fünf Nebenquests, insgesamt sind es achtzig.'],
      ['Hauptquests', 'Sie gehören zur Geschichte: Ein Kapitel endet erst, wenn alle drei geschafft sind. Kompass und Karte zeigen sie immer an.'],
      ['Verbündete', 'Wen du in einer Hauptquest für den Widerstand gewinnst, der kämpft in Kapitel 9 und 10 an deiner Seite.'],
      ['Unter Zeitdruck', 'Läuft oben eine Uhr, zählt jede Sekunde. Ist sie abgelaufen, beginnst du beim Auftraggeber neu.'],
      ['Finden', 'Kommst du einem Auftraggeber nahe, erscheint ein Ausrufezeichen. Bei unbekannten Quests verrät das Tagebuch, wo du suchen kannst.'],
      ['Verfolgen', 'Im Tagebuch wählst du, welche Nebenquest Kompass und Karte blau anzeigen.'],
      ['Suchgebiet', 'Manchmal zeigt der Kompass nur die Gegend. Suchst du dort eine Weile, zeigt er die genaue Stelle.'],
      ['Gescheitert', 'Geh zum Auftraggeber zurück und versuche es noch einmal. Verloren ist nichts.'],
      ['Nur bei Nacht', 'Manches geschieht erst im Dunkeln. An der markierten Stelle kannst du auf die Nacht warten.'],
      ['Duelle und Wettschießen', 'Währenddessen greifen dich die Wachen der Umgebung nicht an.'],
      ['Heiltrank (U)', 'Heilt dich sofort vollständig.'],
      ['Nebeltrank (O)', 'Verhüllt dich 25 Sekunden lang. Gegner sehen dich dann nur noch aus der Nähe.'],
      ['Sternenerz', 'Damit verbessert ein Schmied deine Ausrüstung auf die vierte Stufe.'],
      ['Titel', 'Im Tagebuch unter „Ruhm“ wählst du, welchen Titel Lorian trägt.'],
    ],
  },
  {
    id: 'welt', name: 'Welt', spalten: ['Thema', 'Gut zu wissen'],
    zeilen: [
      ['Goldene Truhen', 'Versteckte Truhen leuchten golden. Nach dem Öffnen erlischt der Schein.'],
      ['Hochsitze', 'Schieß einen Seilpfeil in den Strohballen am Balken, dann kannst du hinaufklettern.'],
      ['Lagerfeuer', 'Hier fertigst du Pfeile, drehst Seile, baust Fallen, kochst, braust Tränke und verbesserst deine Ausrüstung selbst.'],
      ['Reisende in Not', 'Wer sie vor Banditen rettet, bekommt eine Belohnung.'],
      ['Nacht und Wetter', 'Bei Nacht, Nebel und Regen sehen Wachen schlechter. Regen schluckt außerdem Geräusche.'],
      ['Reisen', 'Über Pause und Reisen kommst du in frühere Gebiete zurück und kannst Verpasstes nachholen.'],
    ],
  },
  {
    id: 'leute', name: 'Bewohner', spalten: ['Thema', 'Gut zu wissen'],
    zeilen: [
      ['Tagesablauf', 'Bewohner arbeiten am Tag, essen mittags und abends, treffen sich nach Feierabend am Brunnen oder Feuer und schlafen nachts im Haus. In Städten geht man später ins Bett.'],
      ['Ansprechen', 'Wer wach ist und keine Angst hat, antwortet dir. Wer gerade isst, sagt dir das auch.'],
      ['Zuhören', 'Bewohner reden miteinander. Stell dich dazu, dann hörst du, was in der Gegend los ist.'],
      ['Gefahr', 'Bei einem Kampf in der Nähe oder einem gezogenen Bogen laufen die Leute weg oder flüchten ins Haus. Wer einen Toten findet, schreit, und das hören auch die Wachen.'],
      ['Bettler', 'Für eine Münze verrät dir ein Bettler etwas, das auf der Straße jeder weiß, nur du noch nicht.'],
      ['Heilerin', 'Elara versorgt deine Wunden, sooft du zu ihr kommst.'],
      ['Personen', 'Im Tagebuch (J) stehen unter „Personen“ die wichtigen Menschen deiner Reise. Ihre Geschichte füllt sich, je mehr du über sie erfährst.'],
    ],
  },
  {
    id: 'faehigkeiten', name: 'Fähigkeiten', spalten: ['Thema', 'Gut zu wissen'],
    zeilen: [
      ['Erfahrung', 'Erfahrung gibt es für Aufgaben und Quests, besiegte Gegner (lautlos mehr), Kopftreffer, entdeckte Orte, Truhen, die Chronik und Herausforderungen.'],
      ['Stufen', 'Lorian kann bis Stufe 50 aufsteigen. Jede Stufe bringt 2 Fähigkeitspunkte, die ersten kommen schnell, die hohen brauchen viel Erfahrung aus Quests, Kämpfen und Herausforderungen. Taste I öffnet das Können-Fenster.'],
      ['Bäume', 'Bogenschütze, Assassine, Krieger und Überlebenskünstler haben je vier Fähigkeiten mit drei Rängen. Die unteren werden ab Stufe 5, 9 und 13 frei, jeder weitere Rang zehn Stufen später. Rang 1 kostet einen Punkt, Rang 2 zwei, Rang 3 drei.'],
      ['Planen', 'Lange reichen die Punkte nicht für alles. Entscheide, was zu deiner Spielweise passt: erst gegen Ende kannst du alle Bäume meistern.'],
      ['Herausforderungen', 'Im Können-Fenster stehen 144 Herausforderungen in sieben Gruppen, etwa 15 Kopftreffer, 10 lautlos Ausgeschaltete oder 15 Nebenquests. Jede bringt einmal viel Erfahrung.'],
      ['Tränke', 'Mit „Tränke herstellen“ braust du am Lagerfeuer Heiltränke aus Kräutern, ab Rang 2 auch Nebeltränke.'],
      ['Erholung', 'Außerhalb von Kämpfen kehrt langsam Lebensenergie zurück, bis 40 %. „Schnellere Regeneration“ macht das schneller und füllt mit Rang 3 ganz auf.'],
    ],
  },
  {
    id: 'inventar', name: 'Inventar und Handel', spalten: ['Thema', 'Gut zu wissen'],
    zeilen: [
      ['Inventar (Tab)', 'Zeigt alles, was Lorian trägt, in neun Fächern: Waffen, Bögen, Pfeile, Rüstungen, Kleidung, Heiltränke, Nahrung, Materialien und Questgegenstände. Wähle ein Feld, um es anzulegen, zu essen oder zu trinken.'],
      ['Angelegt', 'Bogen, Klinge, Rüstung, Umhang und Stiefel wirken nur, wenn sie angelegt sind. Neue Stücke legt Lorian selbst an, wenn sie stärker sind. Pfeilspitzen, Schmuck und Verbesserungen wirken immer.'],
      ['Essen (K)', 'Nahrung gibt Lebensenergie zurück: Äpfel wenig, Brot mehr, Gebratenes am meisten. K isst das Kleinste, das reicht.'],
      ['Pfeile fertigen', 'Holzpfeile aus Holz und Federn, Giftpfeile aus Holzpfeilen und Gift, Brandpfeile aus Holzpfeilen und Fell, Seilpfeile aus einem Holzpfeil und einem Seil.'],
      ['Federn, Seil, Gift', 'Bogenschützen tragen Federn bei sich, Moorechsen und Spione Gift. Seile drehst du am Lagerfeuer aus Fell. Händler verkaufen alles drei.'],
      ['Fallen (L)', 'Aus Holz und Seil. Mit L vor dir auslegen, höchstens drei zugleich. Wer hineintritt, wird verletzt und festgehalten: Gegner kannst du dann lautlos ausschalten. Mit E hebst du eine Falle wieder auf.'],
      ['Kochen', 'Am Lagerfeuer werden aus Fisch und Wildfleisch nahrhafte Braten. Fleisch bringen erlegte Hirsche, Wildschweine, Wölfe und Bären.'],
      ['Selbst verbessern', 'Am Lagerfeuer stellst du eine feine Befiederung, eine gedrehte Sehne, einen Wetzstein und ein Lederpolster her. Jedes davon wirkt dauerhaft.'],
      ['Händler', 'In Valenfurt und im Flussdorf gibt es Schmied, Waffenhändler, Rüstungshändlerin, Kräuterhändlerin und einen Allgemeinen Händler. Unter dem Markt von Valenfurt wartet der Schwarzmarkt.'],
      ['Verkaufen', 'Händler kaufen Material und Nahrung. Waffen-, Rüstungshändler, Schmiede und der Schwarzmarkt nehmen auch gebrauchte Ausrüstung, die sie selbst führen, für zwei Fünftel des Preises. Angelegtes verkaufst du nicht.'],
      ['Verbessern', 'Schmiede verbessern Bogen, Klinge und Rüstung in vier Stufen. Die letzte braucht Sternenerz.'],
    ],
  },
]

/** Nachschlagewerk in der Pause. */
export default function Tipps({ onZurueck }) {
  const [offen, setOffen] = useState('gegner')
  const { spalten, zeilen } = REITER.find((r) => r.id === offen)

  const blaettere = (e) => {
    const schritt = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!schritt) return
    e.preventDefault()
    const i = (REITER.findIndex((r) => r.id === offen) + schritt + REITER.length) % REITER.length
    setOffen(REITER[i].id)
    e.currentTarget.children[i].focus()
  }

  return (
    <div className="tipps">
      <div className="reiter" role="tablist" aria-label="Themen" onKeyDown={blaettere}>
        {REITER.map((r) => (
          <button key={r.id} id={`tipp-${r.id}`} type="button" role="tab" aria-selected={r.id === offen} aria-controls="tipp-inhalt" tabIndex={r.id === offen ? 0 : -1} autoFocus={r.id === 'gegner'} onClick={() => setOffen(r.id)}>
            {r.name}
          </button>
        ))}
      </div>
      <div className="inhalt" id="tipp-inhalt" key={offen} role="tabpanel" aria-labelledby={`tipp-${offen}`} tabIndex={0}>
        <table>
          <thead>
            <tr>{spalten.map((s) => <th key={s} scope="col">{s}</th>)}</tr>
          </thead>
          <tbody>
            {zeilen.map(([name, ...rest]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {rest.map((text, i) => <td key={spalten[i + 1]}>{text}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <nav>
        <button type="button" className="haupt" onClick={onZurueck}>Zurück</button>
      </nav>
    </div>
  )
}
