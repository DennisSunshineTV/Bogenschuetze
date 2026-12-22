// Was Gegner einander erzählen, wenn sie sich ungestört glauben. Jedes Gespräch wechselt zwischen den beiden ab.
// Manches davon hilft Lorian weiter.

const KRONE = [
  ['Meine Füße bringen mich um.', 'Dann zieh die Stiefel aus.', 'Damit der Hauptmann mich barfuß findet? Lieber nicht.'],
  ['Hast du den Bogenschützen schon gesehen?', 'Wer den sieht, erzählt hinterher nichts mehr.', 'Sehr beruhigend. Danke.'],
  ['Drei Monate ohne Sold.', 'Der Hauptmann sagt, nächste Woche.', 'Das sagt er seit drei Monaten.'],
  ['Wenn du etwas Verdächtiges siehst, sag Bescheid.', 'Und wenn es nur ein Reh ist?', 'Dann gibt es wenigstens Abendessen.'],
  ['Ich habe vorhin etwas im Heu rascheln hören.', 'Hast du nachgesehen?', 'Ich bin doch nicht verrückt.'],
  ['Wen haben die Schützen eigentlich im Rücken?', 'Niemanden. Darum drehen sie sich dauernd um.'],
]
const BANDITEN = [
  ['Der Letzte hatte nur Rüben dabei.', 'Und?', 'Ich hasse Rüben.'],
  ['Wenn es brenzlig wird, bin ich weg.', 'Du bist immer als Erster weg.', 'Darum lebe ich noch.'],
  ['Die Soldaten sehen weg, solange wir teilen.', 'Und wenn wir nicht teilen?', 'Dann sehen sie hin.'],
  ['Warte im Gebüsch, bis er vorbei ist, dann von hinten.', 'Das ist doch feige.', 'Das ist ein Beruf.'],
]
const SOELDNER = [
  ['Malrec zahlt gut.', 'Tote zahlen besser. Die feilschen nicht um ihre Taschen.'],
  ['Ein Schütze spannt den Bogen, du siehst es, du gehst zur Seite.', 'Und wenn du es nicht siehst?', 'Dann musst du dir über den Sold keine Gedanken mehr machen.'],
  ['Sieben Feldzüge, kein einziger Kratzer.', 'Und die Narbe da?', 'Meine Frau.'],
]
const RITTER = [
  ['Holzpfeile! Sie prallen ab wie Hagel.', 'Es gibt auch andere Spitzen, Herr.', 'Schweig und putz weiter.'],
  ['Unter dem Helm hört man nichts und sieht noch weniger.', 'Wozu tragt Ihr ihn dann?', 'Damit ich morgen noch einen Kopf habe.'],
]
const SPAEHER = [
  ['Du siehst doch sonst alles. Warum bist du so blass?', 'Weil ich seit einer Stunde nichts sehe.'],
  ['Wenn etwas ist, blase ich ins Horn.', 'Und wenn du nicht mehr dazu kommst?', 'Dann war es wirklich etwas.'],
]
const HAUPTMANN = [
  ['Wer schläft auf Wache?', 'Niemand, Hauptmann.', 'Dann träumt da drüben jemand mit offenen Augen.'],
  ['Zusammenbleiben, verstanden? Wer allein losrennt, stirbt allein.', 'Und wenn Euch etwas zustößt?', 'Dann rennt ihr sowieso alle.'],
]
const KAPITEL = {
  1: [['Das ganze Dorf für einen einzigen Mann?', 'Befehl ist Befehl.', 'Das Kind am Brunnen hatte keinen Befehl.']],
  2: [['Die Gefangenen gehen bald nach Norden.', 'Wohin?', 'Eisenklamm. Frag nicht weiter.']],
  3: [['Im Hohlweg sitzen Banditen.', 'Und wir tun nichts?', 'Der Hauptmann bekommt seinen Anteil.']],
  4: [['Im Rittersaal liegen Papiere, die keiner sehen darf.', 'Woher weißt du das?', 'Weil keiner sie sehen darf.']],
  5: [['Halte dich vom Schwarzen Tümpel fern.', 'Wegen der Echsen?', 'Wegen dem, was die Echsen frisst.']],
  6: [['Vorgrim war heute wieder in der Folterkammer.', 'Er ist immer in der Folterkammer.', 'Eben.']],
  7: [['Seit wann arbeitet die Ratskanzlei nachts?', 'Seit niemand mehr fragt.'], ['Gibt es im Kanal wirklich einen Weg zur Kanzlei?', 'Wenn, dann steht jemand davor. Hoffe ich.']],
  8: [['Der König ist krank, heißt es.', 'Und wer sagt das?', 'Der, der seine Briefe unterschreibt.']],
  9: [['Das sollen Bauern sein? Die stehen da wie Soldaten.', 'Bauern, denen man alles genommen hat.', 'Das ist schlimmer.']],
  10: [['Hast du den Mann ohne Gesicht gesehen?', 'Man sieht ihn nicht. Man friert nur plötzlich.']],
}

const NACH_ART = { bandit: BANDITEN, soeldner: SOELDNER, ritter: RITTER, spaeher: SPAEHER, hauptmann: HAUPTMANN }

/** Ein Gespräch, das zu a und b passt und noch nicht zu oft lief. a beginnt. */
export function gespraech(a, b, nummer, gehoert) {
  const topf = [...(NACH_ART[a] ?? KRONE), ...(a !== 'bandit' && b !== 'bandit' ? [...KRONE, ...(KAPITEL[nummer] ?? []), ...(KAPITEL[nummer] ?? [])] : [])]
  const neu = topf.filter((g) => !gehoert.has(g))
  const g = (neu.length ? neu : topf)[Math.floor(Math.random() * (neu.length || topf.length))]
  gehoert.add(g)
  return g
}
