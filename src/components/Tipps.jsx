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
      ['Ducken (Strg / C)', 'Halte Strg, um geduckt zu schleichen, solange die Taste unten ist. C schaltet das Schleichen dauerhaft an, bis du wieder C drückst. Im Fenster schließt Strg+W den Browser-Tab (der Browser fragt vorher nach), im Vollbild ist Strg+W gesperrt.'],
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
      ['Quest verfolgen', 'Im Tagebuch (J) wählst du eine Quest und klickst „Quest verfolgen“. Das geht bei Haupt- und Nebenquests, auch bei noch nicht angenommenen, solange du in ihrem Gebiet bist. Ihr Ziel leuchtet dann auf Kompass, Minikarte und Karte und zeigt immer die Entfernung. Liegt es hinter dir, zeigt ein Pfeil am Kompassrand, in welche Richtung du dich drehen musst.'],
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
      ['Dein Weg', 'Ob lautloser Assassine, meisterhafter Bogenschütze, Krieger oder Abenteurer: Du entscheidest selbst. Im Fenster Fähigkeiten (I) zeigt „Dein Weg“ oben links, welcher Spielweise du bisher folgst. Es zählt, was du tust: lautlose Erfolge, Treffer aus der Ferne, offene Kämpfe, gefundene Orte und Schätze.'],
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
      ['Stufen', 'Lorian kann bis Stufe 50 aufsteigen. Jede Stufe bringt 2 Fähigkeitspunkte, die ersten kommen schnell, die hohen brauchen viel Erfahrung aus Quests, Kämpfen, Jagd (10 Erfahrung je Tier) und Herausforderungen. Erlegtes Wild kehrt nach 5 bis 10 Minuten an seinen Platz zurück. Einzigartige Tiere wie die Moorbestie und die Bären bleiben besiegt. Taste I öffnet Inventar / Ausrüstung, daneben liegen die Reiter Fähigkeiten und Herausforderungen.'],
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
      ['Inventar (I)', 'Zeigt alles, was Lorian trägt, in neun Fächern: Waffen, Bögen, Pfeile, Rüstungen, Kleidung, Heiltränke, Nahrung, Materialien und Questgegenstände. Wähle ein Feld, um es anzulegen, zu essen oder zu trinken.'],
      ['Angelegt', 'Bogen, Klinge, Rüstung, Umhang und Stiefel wirken nur, wenn sie angelegt sind. Neue Stücke legt Lorian selbst an, wenn sie stärker sind. Pfeilspitzen, Schmuck und Verbesserungen wirken immer.'],
      ['Essen (K)', 'Nahrung gibt Lebensenergie zurück: Äpfel wenig, Brot mehr, Gebratenes am meisten. K isst das Kleinste, das reicht.'],
      ['Pfeile fertigen', 'Holzpfeile aus Holz und Federn, Giftpfeile aus Holzpfeilen und Gift, Brandpfeile aus Holzpfeilen und Fell, Seilpfeile aus einem Holzpfeil und einem Seil.'],
      ['Federn, Seil, Gift', 'Bogenschützen tragen Federn bei sich, Moorechsen und Spione Gift. Seile drehst du am Lagerfeuer aus Fell. Händler verkaufen alles drei.'],
      ['Fallen (L)', 'Aus Holz und Seil. Mit L vor dir auslegen, höchstens drei zugleich. Wer hineintritt, wird verletzt und festgehalten: Gegner kannst du dann lautlos ausschalten. Mit E hebst du eine Falle wieder auf.'],
      ['Kochen', 'Am Lagerfeuer werden aus Fisch und Wildfleisch nahrhafte Braten. Fleisch bringen erlegte Hirsche, Wildschweine, Wölfe und Bären.'],
      ['Selbst verbessern', 'Am Lagerfeuer stellst du eine feine Befiederung, eine gedrehte Sehne, einen Wetzstein und ein Lederpolster her. Jedes davon wirkt dauerhaft.'],
      ['Händler', 'In Valenfurt und im Flussdorf gibt es Schmied, Waffenhändler, Rüstungshändlerin, Kräuterhändlerin und einen Allgemeinen Händler. Unter dem Markt von Valenfurt wartet der Schwarzmarkt.'],
      ['Verkaufen', 'Händler kaufen Material und Nahrung. Waffen-, Rüstungshändler, Schmiede und der Schwarzmarkt nehmen auch gebrauchte Ausrüstung, die sie selbst führen, für zwei Fünftel des Preises. Angelegtes verkaufst du nicht.'],
      ['Verbessern', 'Schmiede verbessern Bogen, Klinge und Rüstung in vier Stufen. Die letzte braucht Sternenerz. Im Versteck geht das am Schleifstein auch selbst.'],
    ],
  },
  {
    id: 'versteck', name: 'Versteck', spalten: ['Station', 'Gut zu wissen'],
    zeilen: [
      ['Hinkommen', 'Ab Kapitel 2 steht Lorians Versteck ganz oben auf der Reisekarte (Esc, dann Reisen, oder Karte M). Gegner gibt es dort keine.'],
      ['Bett', 'Schlafen füllt die Lebensenergie, stellt die Uhr auf den frühen Morgen (6:30) oder den Abend (19:00) und speichert. Mit der Schlafkammer bist du danach 30 Minuten lang ausgeruht und hast mehr Lebensenergie.'],
      ['Waffenwand', 'Öffnet das Inventar: Bogen, Klinge, Rüstung, Umhang und Stiefel wechseln.'],
      ['Schleifstein', 'Bogen, Klinge und Rüstung verbessern wie beim Schmied. Mit der Schmiedeecke kostet es weniger Münzen.'],
      ['Werkbank', 'Pfeile, Seile, Fallen und eigene Verbesserungen herstellen. Mit der Werkstatt entstehen aus demselben Material mehr Pfeile.'],
      ['Kräutertisch', 'Tränke brauen und kochen. Mit der Lagerküche braucht jeder Trank ein Heilkraut weniger.'],
      ['Kartentisch', 'Eine Gebietskarte studieren: Dort zeigt die Karte (M) danach die geheimen Orte, mit dem Ausguck auch versteckte Truhen. Von hier reist du auch los.'],
      ['Plantisch', 'Zeigt die offenen Aufgaben des aktuellen Kapitels. Eine Vorbereitung (leiser, härtere Pfeile, härtere Klinge, mehr Lebensenergie) wirkt, bis du ins Versteck zurückkehrst.'],
      ['Truhe', 'Lagert alles, was sich stapelt: Pfeile, Material, Kräuter, Tränke, Nahrung. Das Lager bleibt im Versteck, Ausbauten und Vorbereitungen dürfen sich daraus bedienen.'],
      ['Ausbauen', 'An der Tafel vor der Tür: Schlafkammer, Werkstatt, Schmiedeecke, Vorratslager, Lagerküche, Kräutergarten, Fluchtstollen und Ausguck. Manche Nebenquests schenken die erste Stufe.'],
      ['Ernte', 'Kräutergarten, Fluchtstollen und Lagerküche bringen alle 10 Minuten Spielzeit Heilkräuter, Feuersteine und Brot ins Lager, höchstens drei Ernten auf einmal. Eingebracht wird beim Ankommen und beim Schlafen.'],
    ],
  },
  {
    id: 'wetter', name: 'Wetter & Tageszeit', spalten: ['Lage', 'Was sie bewirkt'],
    zeilen: [
      ['Tageszeiten', 'Ein Spieltag dauert 30 Minuten, eine Spielstunde 75 Sekunden. Tageszeit und Wetter stehen oben rechts unter der Uhr.'],
      ['🌙 Nacht', '00:00–04:00 und 22:00–24:00 Uhr. Im Dunkeln sehen die Wachen weniger weit, manche Wachen und die Bewohner schlafen. Fackeln und Feuer verraten dich trotzdem.'],
      ['🌄 Morgendämmerung', '04:00–06:00 Uhr. Noch ist es dunkel und fast alle schlafen, die Nachtwache ist müde unterwegs.'],
      ['🌅 Früher Morgen', '06:00–08:00 Uhr. Um 6 Uhr wechseln die Wachen, die Bewohner stehen auf.'],
      ['☀️ Morgen', '08:00–10:00 Uhr. Die Bewohner sind bei der Arbeit, die Tagwache geht ihre gewohnten Runden.'],
      ['🌤️ Vormittag', '10:00–12:00 Uhr. Helles Licht: Wer nicht im Schatten bleibt, fällt auf.'],
      ['☀️ Mittag', '12:00–14:00 Uhr. Die Bewohner essen zu Mittag. Im hellen Sonnenlicht wirst du am weitesten gesehen, Schatten von Mauern, Dächern und Bäumen sind dann besonders wertvoll.'],
      ['🌤️ Nachmittag', '14:00–18:00 Uhr. Die Bewohner arbeiten, die Schatten werden länger.'],
      ['🌇 Abend', '18:00–22:00 Uhr. Feierabend, die Bewohner treffen sich. Mit der Dämmerung bieten lange Schatten gute Deckung.'],
      ['Wachwechsel', 'Um 6 Uhr und um 22 Uhr lösen sich die Wachen ab. Eine knappe halbe Stunde bleiben die Streifen stehen und achten kaum auf ihre Umgebung: die beste Gelegenheit, vorbeizuschleichen.'],
      ['Nachtwache', 'Von 22 bis 6 Uhr gehen die Streifen ihre Runden andersherum, langsamer und mit längeren Pausen. Ein Weg, der am Tag versperrt ist, kann nachts frei sein. Wachen, die nur nachts schlafen, liegen von 22 bis 6 Uhr.'],
      ['Sonnenschein', 'Klare Sicht für alle. Nachts heißt das: sternklar.'],
      ['Nebel', 'Wachen sehen dich deutlich später. Ideal, um sich an Posten heranzuschleichen.'],
      ['Regen', 'Verkürzt die Sicht der Wachen, dämpft deine Schritte und wäscht Blutspuren fort. Wer im Regen steht, wird nass. Wege und Pflaster werden dunkel und glänzen, Fackeln spiegeln sich darin. Nach dem Regen trocknen sie langsam.'],
      ['Gewitter', 'Solange der Donner rollt, hört niemand deine Schritte. Ein Blitz erhellt aber alles, auch dich.'],
      ['Schneefall', 'Das Schneetreiben nimmt Sicht und dämpft Geräusche. Liegt erst Schnee, wird die Welt heller.'],
      ['Starker Wind', 'Übertönt deine Schritte und andere Geräusche. Aber er treibt Pfeile ab: Der Pfeil unter der Uhr zeigt, wohin der Wind weht. Halte auf weite Entfernung gegen den Wind.'],
      ['Lichter bei Nacht', 'Nachts leuchten erhellte Fenster, Fackeln, Laternen und Feuer weithin. Wo Licht ist, wird man gesehen: Schleiche lieber durch die dunklen Gassen dazwischen.'],
      ['Warten', 'Passt dir Zeit oder Wetter nicht, schlafe im Versteck bis zum frühen Morgen oder zum Abend, oder warte im Schatten auf Nebel, Regen und den Wachwechsel.'],
    ],
  },
  {
    id: 'anzeige', name: 'Anzeige & Menü', spalten: ['Anzeige', 'Was sie zeigt'],
    zeilen: [
      ['Lebensenergie', 'Roter Balken unten links. Wird es knapp, pulsiert er und der Bildrand färbt sich rot: Heilkraut (H) oder Heiltrank (U) nehmen.'],
      ['Ausdauer', 'Grüner Balken darunter. Hiebe, Blocken und Ausweichen kosten Ausdauer, in Ruhe füllt sie sich wieder. Wird er orange, ist sie fast leer.'],
      ['Stufe und Erfahrung', 'Der Ring um die Stufe und die goldene Erfahrungsleiste zeigen, wie viel Erfahrung bis zur nächsten Stufe fehlt.'],
      ['Waffen', 'Fernkampf zeigt den angelegten Bogen oder die Armbrust, Nahkampf die Klinge. Tab wechselt reihum durch alle Waffen, B nur zwischen Bogen und Armbrust, G nur die Nahkampfwaffe.'],
      ['Pfeiltyp und Anzahl', 'Der gewählte Pfeiltyp steht groß mit der Anzahl übriger Pfeile, darunter alle Pfeilarten. Wechseln mit Q oder dem Mausrad.'],
      ['Kompass', 'Oben in der Mitte: Himmelsrichtungen, Ziele mit Entfernung in Metern und Wachen, die dich suchen.'],
      ['Minimap', 'Oben rechts. Deine Blickrichtung zeigt immer nach oben, das N am Rand nach Norden. Goldene Rauten sind Ziele der Hauptmission, blaue die angenommener Nebenquests, ein großes leuchtendes Ziel gehört zur verfolgten Quest (verfolgen wählst du im Tagebuch), ein gelbes ! ein neuer Auftrag. Ziele außerhalb sitzen am Rand. Rote Punkte sind beobachtete Wachen, orange suchen dich.'],
      ['Aktuelle Mission', 'Oben links stehen Haupt- und Nebenaufgaben. Erledigtes bleibt durchgestrichen stehen.'],
      ['Uhr, Wetter, Geld', 'Vier Kästchen links neben der Minimap: Uhrzeit, Geld, Tageszeit mit Wetter und Wind, Spielzeit. Ist es zu eng, stehen sie darunter.'],
      ['Größe einstellen', 'Unter Optionen → HUD stellst du Minikarte, die vier Kästchen, die Lebensanzeige, die Aufgaben, den Kompass und die Schleichanzeige zwischen 60 und 150 % ein. „Standard zurücksetzen“ stellt alles wieder auf 100 %.'],
      ['Grafik', 'Unter Optionen → Grafik wählst du die Auflösung (4K, 2K, 1080p als Standard, 720p) die Schatten (Leicht, Mittel, Hoch als Standard, Sehr hoch), die Beleuchtung und die Bildeffekte. Ruckelt das Spiel, hilft eine kleinere Auflösung oder leichtere Schatten.'],
      ['Beleuchtung', 'Unter Optionen → Grafik → Beleuchtung stellst du ein, wie hell die Fenster der Häuser nachts leuchten: Leicht, Mittel, Hoch (Standard) oder Sehr stark. Am Tag sieht man den Unterschied kaum.'],
      ['Bildeffekte', 'Sind sie an (Standard), leuchten Lichter und Feuer, die Farben sind gedämpft und düster, und der Bildrand wird dunkler. Aus macht das Bild schlichter und läuft auf schwachen Rechnern flüssiger.'],
      ['Hauptmenü (Esc)', 'Tagebuch mit allen Quests, Karte, Fähigkeiten, Inventar / Ausrüstung, Reisen, Herausforderungen, Tipps, Speichern, Laden und Optionen mit allen Einstellungen.'],
      ['Spielstände', 'Drei Plätze zum Speichern zeigen Kapitel, Stufe, deine gesamte Spielzeit, den Gesamtfortschritt in Prozent und wann gespeichert wurde. Mit „Spielstand löschen“ leerst du einen Platz. Vor dem Überschreiben und Löschen fragt das Spiel nach. Deine Spielzeit steht auch im Inventar unter den Fähigkeitspunkten.'],
      ['Inventar / Ausrüstung (I)', 'Links das Angelegte und deine Werte, rechts alles, was du trägst: Waffen, Bögen, Pfeile, Rüstungen, Kleidung, Vorräte und Material. Anklicken legt an oder ab.'],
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
