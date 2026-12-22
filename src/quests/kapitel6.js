// Nebenquests im Kerker der Schwarzen Schlucht. Aufbau der Daten: siehe plan.js.
import { HAUPT } from './haupt/kapitel6.js'

const O = Math.PI / 2
export const QUESTS = [
  ...HAUPT,
  {
    id: 'vergessener', name: 'Der vergessene Gefangene', stufe: 2,
    text: 'Im Nordtrakt gibt es eine Zelle, die in keinem Buch steht. Darin sitzt jemand. Seit neunzehn Jahren.',
    ziel: 'Befreie den Gefangenen aus der seit Jahren verschlossenen Zelle.',
    hinweis: 'Im Nordtrakt, an der Ostseite des Gangs',
    geber: {
      x: 1.4, z: -44, steht: [4.6, -44], person: 'alter', wach: false, blick: O, geht: 'q:vergessener:2', radius: 1.7, zeichenHoch: 2.1, wer: 'Stimme hinter dem Gitter', aktion: 'Mit dem Gefangenen sprechen',
      text: ['Oh. Ein Gesicht. Verzeih, ich habe das Sprechen ein wenig verlernt. Man spricht hier hauptsächlich mit einer Ratte.', 'Den Schlüssel zu meiner Tür haben sie vor Jahren verloren. Der alte Totengräber hatte ihn zuletzt. Man hat ihn mitsamt dem Bund begraben, drüben in den Katakomben.'],
      ja: 'Ich finde den Schlüssel.', dann: 'Lass dir Zeit. Ich meine es ernst, ich habe reichlich davon.',
    },
    schritte: [
      { text: 'Suche in den Katakomben nach dem Schlüsselbund des Totengräbers', suche: { x: -59, z: -14, r: 24 }, punkte: [{ x: -47.2, z: -30.6, sammel: 'schluessel', hoch: 0.05, aktion: 'Schlüsselbund nehmen', wer: 'Grab des Totengräbers', text: ['Der Bund liegt auf seiner Brust, die Hände darüber gefaltet. Ein Schlüssel ist blanker als die anderen. Er hat ihn oft in der Hand gehabt.'] }] },
      { text: 'Schließ die Zelle im Nordtrakt auf', rueckkehr: ['Das Schloss braucht drei Versuche. Dann gibt es nach, mit einem Laut wie ein Seufzer.', 'So. Das ist also die andere Seite der Tür. Sie sieht genauso aus.'], punkt: { aktion: 'Zelle aufschließen', radius: 1.7 } },
      { text: 'Sprich mit dem befreiten Gefangenen', punkte: [{ x: 0.6, z: -41, person: 'alter', blick: 0, aktion: 'Mit Lukan sprechen', wer: 'Lukan', text: ['Neunzehn Jahre. Ich habe damals ein Lied gesungen. Über Malrec. Es war nicht einmal ein gutes Lied.', 'Ich gehe jetzt hinaus und sehe nach, ob es den Himmel noch gibt. Das hier habe ich unter dem Stein gespart, für den Tag. Heute ist der Tag.'] }] },
    ],
    belohnung: { ep: 140, muenzen: 45, traenke: 1, punkte: 1 },
  },
  {
    id: 'besitz', name: 'Die gestohlenen Besitztümer', stufe: 2,
    text: 'Was den Gefangenen abgenommen wird, landet in der östlichen Wachstube. Für die Wachen ist es Beute, für die Leute alles, was sie noch hatten.',
    ziel: 'Hol die persönlichen Gegenstände der Gefangenen aus dem gut bewachten Lagerraum zurück.',
    hinweis: 'Draußen in der Schwarzen Schlucht, am Weg',
    geber: {
      x: -12, z: 116, person: 'magd', blick: -0.6, wer: 'Gerda, der die Flucht gelang',
      text: ['Ich bin durch den Kanal entkommen. Die anderen nicht. Und mein Ehering auch nicht.', 'Sie sammeln alles in einer Wachstube im Osten, hinter dem großen Gewölbe. Eine Geige, eine Puppe, Briefe. Die Wachen spielen Karten darum.'],
      ja: 'Ich hole es zurück.', dann: 'Die Puppe zuerst, wenn du wählen musst. Das Kind fragt jede Nacht.',
    },
    schritte: [
      { text: 'Nimm in der östlichen Wachstube die drei Bündel an dich', punkte: [
        { x: 23.5, z: -26.4, ding: 'sack', aktion: 'Bündel nehmen', wer: 'Bündel', text: ['Obenauf eine Puppe mit einem Knopfauge. Das andere fehlt schon länger.'] },
        { x: 34, z: -15.6, ding: 'buch', aktion: 'Briefe nehmen' }, { x: 27, z: -21.5, ding: 'kiste', aktion: 'Kästchen nehmen' },
      ] },
      { text: 'Bring Gerda die Sachen', rueckkehr: ['Der Ring. Der Ring, und die Puppe, und … oh, die Briefe. Ich bringe es allen. Jedem einzeln.', 'Das lag dazwischen, es gehört keinem von uns. Ein Dolch, schmal wie ein Dietrich. Der Schließer hat ihn wohl verspielt.'] },
    ],
    belohnung: { ep: 140, muenzen: 35, ausruestung: 'schliesserdolch' },
  },
  {
    id: 'katakomben', name: 'Die versiegelten Katakomben', stufe: 3,
    text: 'Die Mönche haben den Kerker nicht gebaut, sondern gefunden. Was darunter liegt, haben sie mit drei Siegeln verschlossen.',
    ziel: 'Öffne und erkunde den geheimen Bereich unterhalb des Kerkers.',
    hinweis: 'In den alten Katakomben, an der Südwand',
    orte: [{ id: 'untergruft', name: 'Versiegelte Katakomben', x: -57, z: -14, r: 8, unten: true, geheim: true }],
    kammern: [{ id: 'untergruft', x: -57, z: -14, b: 22, t: 15, einstieg: { x: -56, z: -12 }, offen: 'q:katakomben:1', saeulen: [[-63, -17], [-63, -11], [-51, -17], [-51, -11]], lichter: [[-57, -20.5], [-66.5, -14], [-47.5, -14]], hinab: 'In die Tiefe steigen', zu: 'Drei Siegel halten die Platte. Sie glimmen noch' }],
    geber: {
      x: -53, z: 4.6, ding: 'tafel', blick: Math.PI, weit: 13, zeichenHoch: 2.2, wer: 'Tafel der Mönche', aktion: 'Inschrift lesen',
      text: ['„Wir gruben nach Stille und fanden sie. Unter uns liegt etwas, das älter ist als Gebete. Es schläft nicht. Es wartet nur leise.“', '„Drei Siegel haben wir gesetzt. Wer sie bricht, möge vorher essen.“ Offenbar ein Mönch mit Humor.'],
      ja: 'Die Siegel brechen', dann: 'Drei Siegel, verteilt über die Katakomben. Eines glimmt ganz in der Nähe.', nein: 'Die Siegel in Ruhe lassen', sonst: 'Eine kluge Entscheidung. Die Tafel wirkt fast enttäuscht.',
    },
    schritte: [
      { text: 'Brich die drei Siegel in den Katakomben', punkte: [[-70.6, -4], [-47.6, -17], [-62, -31]].map(([x, z]) => ({ x, z, ding: 'siegel', aktion: 'Siegel brechen', laut: 6 })) },
      { text: 'Steig hinab, besiege die Schatten und öffne die Truhe', wachen: [{ art: 'schemen', in: 'untergruft', x: -64, z: -18, blick: -1.5 }, { art: 'schemen', in: 'untergruft', x: -50, z: -19, blick: 1.5 }, { art: 'schemen', in: 'untergruft', x: -64.5, z: -9, blick: -1 }], punkte: [{ in: 'untergruft', x: -60, z: -20.6, truhe: true, versteckt: true, blick: 0, aktion: 'Uralte Truhe öffnen', gibt: { sternpfeile: 3, muenzen: 30 } }] },
    ],
    belohnung: { ep: 160, muenzen: 50, erz: 1, nebeltraenke: 1 },
  },
  {
    id: 'liste', name: 'Die verschwundene Gefangenenliste', stufe: 2,
    text: 'Vorgrims Schreiber hat über jeden Gefangenen Buch geführt. Dann hat er die Liste zerrissen und die Teile versteckt, damit niemand sie verbrennen kann.',
    ziel: 'Finde die Liste mit den Namen der vermissten Bewohner.',
    hinweis: 'In der Schwarzen Schlucht, östlich des Wegs',
    geber: {
      x: 12, z: 121, person: 'moench', blick: 0.7, wer: 'Schreiber Anton',
      text: ['Ich habe für Vorgrim geschrieben. Ja. Sieh mich ruhig so an. Vierhundertelf Namen. Ich kenne jeden.', 'Als er befahl, die Liste zu verbrennen, habe ich Altpapier verbrannt. Die Liste liegt in drei Teilen drin: in der Torwachstube, bei den Folterbänken und im Archiv. Ihre Familien suchen sie. Ich war zu feige, sie zu holen.'],
      ja: 'Ich bringe dir die Namen.', dann: 'Hinter dem, was niemand anfasst. So habe ich sie versteckt.',
    },
    schritte: [
      { text: 'Finde die drei Teile der Gefangenenliste im Kerker', punkte: [
        { x: 9.6, z: 44, sammel: 'dokument', aktion: 'Papier hervorziehen', wer: 'Liste, erster Teil', text: ['„… Müller aus Schattenhain, verlegt. Kind, ohne Namen, will ihn nicht sagen. Ich habe „Spatz“ notiert …“'] },
        { x: -13.6, z: -71, sammel: 'dokument', aktion: 'Papier hervorziehen', wer: 'Liste, zweiter Teil', text: ['Hier hat die Hand gezittert. Hinter jedem dritten Namen steht ein kleines Kreuz. Hinter einem ein Ausrufezeichen: „Entkommen!“'] },
        { x: 5.6, z: -83.6, sammel: 'dokument', aktion: 'Papier hervorziehen', wer: 'Liste, dritter Teil', text: ['Der letzte Name ist sein eigener. „Anton, Schreiber. Schuldig.“'] },
      ] },
      { text: 'Bring Anton die vollständige Liste', rueckkehr: ['Alle vierhundertelf. Ich schreibe sie ab, für jedes Dorf einmal. Und dann gehe ich von Tür zu Tür.', 'Du hast meinen Namen gelesen. Gut. Dann weiß ihn wenigstens einer. Nimm das. Es war mein Lohn, ich will ihn nicht.'] },
    ],
    belohnung: { ep: 150, muenzen: 60, traenke: 1 },
  },
  {
    id: 'tore', name: 'Das Rätsel der fünf Eisentore', stufe: 3,
    text: 'An der Westwand der Zisterne hängen fünf kleine Eisentore mit Hebeln. Ein Baumeister hat sich hier einen Scherz erlaubt, oder ein Vermögen versteckt.',
    ziel: 'Öffne eine geheime Schatzkammer durch ein mechanisches Rätsel.',
    hinweis: 'In der Zisterne im Nordosten, an der Westwand',
    orte: [{ id: 'torkammer', name: 'Kammer der fünf Tore', x: 38, z: -55, r: 6, unten: true, geheim: true }],
    kammern: [{ id: 'torkammer', x: 38, z: -55, b: 14, t: 14, einstieg: { x: 41.5, z: -56 }, offen: 'q:tore:1', saeulen: [[34, -59], [34, -51]], lichter: [[38, -61], [44, -50]], hinab: 'In die Schatzkammer steigen', zu: 'Eine Eisenplatte. Dahinter greifen Zahnräder ins Leere' }],
    geber: {
      x: 33.4, z: -47, ding: 'tafel', blick: 0.9, weit: 12, zeichenHoch: 2.2, wer: 'Tafel des Baumeisters', aktion: 'Inschrift lesen',
      text: ['„Fünf Tore, fünf Hebel. Doch kein Hebel ist allein: Jeder bewegt sein eigenes Tor und die Tore gleich daneben.“', '„Stehen alle fünf zugleich offen, so öffnet sich, was ich dem Abt nie auf die Rechnung gesetzt habe.“'],
      ja: 'Die Hebel umlegen', dann: 'Ein offenes Tor ist hochgezogen. Ziel ist, dass alle fünf oben sind.', nein: 'Weitergehen', sonst: 'Die Zahnräder warten.',
    },
    schritte: [
      { text: 'Öffne alle fünf Eisentore zugleich', art: 'raetsel', typ: 'gitter', sagt: 'Alle fünf Tore stehen offen. Eine Eisenplatte gleitet zur Seite', teile: [-63, -60.6, -58.2, -55.8, -53.4].map((z, i) => ({ x: 31.2, z, blick: O, start: [1, 0, 1, 1, 0][i], ziel: 0, kippt: [i - 1, i, i + 1].filter((j) => j >= 0 && j < 5) })) },
      { text: 'Plündere die geheime Schatzkammer', punkte: [
        { in: 'torkammer', x: 36, z: -61.2, truhe: true, versteckt: true, blick: 0, aktion: 'Schatz des Baumeisters öffnen', gibt: { durchpfeile: 6, seilpfeile: 2 } },
        { in: 'torkammer', x: 32, z: -55, ding: 'sack', aktion: 'Goldsäcke nehmen', gibt: { muenzen: 40 } },
      ] },
    ],
    belohnung: { ep: 170, muenzen: 60, ausruestung: 'schattenweste', titel: 'tore' },
  },
]
