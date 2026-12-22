// Was Bewohner einander und Lorian sagen. Gespräche wechseln zwischen zwei Leuten ab, der Erste beginnt.

export const MAENNER = ['Bodo', 'Hinnerk', 'Jost', 'Konrad', 'Lutz', 'Matthes', 'Oswin', 'Rasmus', 'Eckart', 'Gunther', 'Ivo', 'Lorenz', 'Merten', 'Nikolaus', 'Ortwin', 'Sigmar', 'Wilm', 'Anselm', 'Detlef', 'Gerold']
export const FRAUEN = ['Agnes', 'Berta', 'Christa', 'Dorle', 'Elsbeth', 'Frieda', 'Gisela', 'Hedwig', 'Irmgard', 'Jutta', 'Liese', 'Mechthild', 'Ottilie', 'Resi', 'Sanne', 'Trude', 'Walburga', 'Ylva', 'Grete', 'Minna']
export const KINDER = ['Ole', 'Fiete', 'Mia', 'Lene', 'Pit', 'Klara', 'Jannes', 'Wiebke', 'Henni', 'Mats']

/** Wie man jemanden nennt, der nach Beruf oder Stand bekannt ist. */
export const BERUF = {
  baeuerin: (n) => `Bäuerin ${n}`,
  knecht: (n) => `Knecht ${n}`,
  magd: (n) => `Magd ${n}`,
  marktfrau: (n) => `Marktfrau ${n}`,
  haendler: (n) => `Händler ${n}`,
  schmied: (n) => `Schmied ${n}`,
  fischer: (n) => `Fischer ${n}`,
  mueller: (n) => `Müller ${n}`,
  muellerin: (n) => `Müllerin ${n}`,
  moench: (n) => `Bruder ${n}`,
  priester: (n) => `Pater ${n}`,
  alter: (n) => `Der alte ${n}`,
  bettler: (n) => `Bettler ${n}`,
  buerger: (n) => `Bürger ${n}`,
  buergerin: (n) => `Bürgerin ${n}`,
  adliger: (n) => `Herr ${n}`,
  dame: (n) => `Frau ${n}`,
  schmuggler: (n) => `Schmuggler ${n}`,
  diener: (n) => `Diener ${n}`,
}

const ALLGEMEIN = [
  ['Hast du gehört? Die Abgaben steigen wieder.', 'Worauf denn diesmal?', 'Auf die Luft, wenn das so weitergeht.'],
  ['Mein Rücken bringt mich noch um.', 'Dann arbeite weniger.', 'Und wer bezahlt dann das Brot?'],
  ['Das Brot war gestern schon hart.', 'Heute ist es von gestern.', 'Das erklärt einiges.'],
  ['Meine Schwester hat geschrieben. Im Süden ist es ruhiger.', 'Gehst du hin?', 'Mit welchem Geld?'],
  ['Hast du den Fremden mit dem Bogen gesehen?', 'Welchen Fremden?', 'Gut. Dann hast du ihn auch nicht gesehen, wenn jemand fragt.'],
  ['Die Kinder werden groß.', 'Und hungrig.', 'Vor allem hungrig.'],
  ['Morgen soll es regnen.', 'Sagt wer?', 'Mein Knie.'],
  ['Früher war hier mehr los.', 'Früher gab es auch mehr zu essen.'],
  ['Wenn das so weitergeht, fahre ich zur See.', 'Du kannst nicht schwimmen.', 'Dann bleibe ich eben auf dem Schiff.'],
  ['So viele Wachen heute.', 'Die suchen jemanden.', 'Hoffentlich finden sie ihn nicht.'],
  ['Hast du schon gegessen?', 'Wann denn? Ich arbeite seit Sonnenaufgang.', 'Ich auch. Darum frage ich ja.'],
  ['Wie geht es deiner Mutter?', 'Sie schimpft wieder. Es geht ihr also gut.'],
]
const ABEND = [
  ['Noch einen Krug?', 'Einen. Dann gehe ich.', 'Das hast du gestern auch gesagt.'],
  ['Was für ein Tag.', 'Jeder Tag ist so ein Tag.'],
  ['Morgen wieder früh raus.', 'Erinnere mich nicht daran.'],
]
const REGEN = [
  ['Ich bin nass bis auf die Knochen.', 'Dann geh doch rein.', 'Drinnen schreit der Kleine.'],
  ['Der Regen ist gut für die Felder.', 'Welche Felder? Die haben sie doch abgebrannt.'],
]
const NACHT = [
  ['Kannst du auch nicht schlafen?', 'Wer kann das schon, in diesen Zeiten.'],
  ['Leise, sonst hört uns die Wache.', 'Die schläft doch selbst.', 'Eben. Weck sie nicht.'],
]
const FREI = [
  ['Hast du es gehört? Malrecs Leute sind fort.', 'Ich glaube es erst, wenn ich es sehe.', 'Dann dreh dich um. Da steht keine Wache mehr.'],
  ['Heute zahle ich zum ersten Mal keine Abgaben.', 'Und was machst du mit dem Geld?', 'Ich kaufe mir ein Brot, das nicht von gestern ist.'],
  ['Es heißt, ein einziger Bogenschütze hat das geschafft.', 'Einer allein? Unsinn.', 'Ich sage nur, was die Leute sagen.'],
]
const KAPITEL = {
  3: [
    ['Der Steuereintreiber war wieder da.', 'Was hat er diesmal genommen?', 'Das Schwein. Das mit den Borsten, meine ich.'],
    ['Die Mühle steht schon wieder still.', 'Dann gibt es morgen kein Mehl.', 'Und übermorgen kein Brot.'],
    ['Brennar hat heute wieder geflucht.', 'Über die Hufeisen?', 'Über die Soldaten, die sie bestellen.'],
  ],
  5: [
    ['Hast du die Lichter heute Nacht gesehen?', 'Ich schaue nicht hin. Wer hinschaut, geht hinterher.'],
    ['Die Netze sind leer.', 'Dann flick sie und versuch es morgen.', 'Sie sind nicht kaputt. Sie sind leer.'],
  ],
  7: [
    ['Die Ratsherren feiern jede Nacht.', 'Wovon denn?', 'Von unseren Abgaben.'],
    ['Im Armenviertel ist wieder einer verschwunden.', 'Wieder die Wachen?', 'Wer sonst.'],
    ['Hast du die Prinzessin je gesehen?', 'Einmal, als Kind. Sie hat gewunken.', 'Mir hat nie jemand gewunken.'],
    ['Drüben in der Taverne sitzt ein Söldner mit roter Schärpe.', 'Serik. Halt dich von dem fern.', 'Warum?', 'Weil er dich sonst irgendwann für Geld sucht.'],
  ],
  8: [
    ['Der König hat heute wieder nichts gegessen.', 'Wer kocht denn für ihn?', 'Malrecs Koch.'],
    ['Leise. Die Wände haben Ohren.', 'Hier haben sogar die Ohren Ohren.'],
  ],
  9: [
    ['Glaubst du, wir gewinnen?', 'Ich glaube, wir haben keine Wahl.'],
    ['Ich habe noch nie ein Schwert gehalten.', 'Halt es am stumpfen Ende.', 'Welches ist denn das stumpfe Ende?'],
    ['Darian sagt, Malrecs Reiter greifen immer zuerst links an.', 'Woher weiß er das?', 'Er ist früher mit ihnen geritten.'],
  ],
}

/** Ein Gespräch, das zur Lage passt und noch nicht zu oft lief. */
export function plauderei({ nummer, abend, regen, nacht, frei }, gehoert) {
  const topf = [...ALLGEMEIN, ...(KAPITEL[nummer] ?? []), ...(KAPITEL[nummer] ?? [])]
  if (abend) topf.push(...ABEND, ...ABEND)
  if (regen) topf.push(...REGEN, ...REGEN)
  if (nacht) topf.push(...NACHT, ...NACHT)
  if (frei) topf.push(...FREI, ...FREI, ...FREI)
  const neu = topf.filter((g) => !gehoert.has(g))
  const liste = neu.length ? neu : topf
  const g = liste[Math.floor(Math.random() * liste.length)]
  gehoert.add(g)
  return g
}

// Kurze Sätze, wenn Lorian vorbeikommt
export const GRUSS = {
  morgen: ['Morgen.', 'Früh auf den Beinen, was?', 'Der Tag fängt gerade erst an, und du siehst schon müde aus.'],
  tag: ['Tag.', 'Pass auf, wo du hintrittst.', 'Na, wieder unterwegs?'],
  abend: ['Guten Abend.', 'Bald wird es dunkel. Dann sind nur noch Diebe und Wachen draußen.', 'Feierabend. Endlich.'],
  nacht: ['Wer schleicht da herum? Ach, du bist es.', 'Hast du mich erschreckt!', 'Um diese Zeit ist hier niemand mit guten Absichten unterwegs. Ich auch nicht. Ich kann nur nicht schlafen.'],
  regen: ['Bei dem Wetter jagt man keinen Hund vor die Tür.', 'Nass bis auf die Knochen. Du auch, wie ich sehe.', 'Der Regen hört heute nicht mehr auf.'],
  verletzt: ['Du blutest ja! Lass das versorgen.', 'Du siehst aus, als hättest du mit einem Bären gerungen.', 'Setz dich lieber, bevor du umfällst.'],
  schleicht: ['Warum schleichst du so herum?', 'Hier sucht dich niemand. Glaube ich.'],
  ruhm: ['Das ist doch der Bogenschütze!', 'Danke. Für alles.', 'Meine Kinder spielen jetzt „Lorian und die Soldaten“. Du gewinnst immer.', 'Wenn du etwas brauchst, frag einfach.'],
  kind: ['Hast du schon mal einen Drachen geschossen?', 'Zeig mal deinen Bogen!', 'Bist du ein Räuber?', 'Ich kann auch schießen. Mit Steinen.'],
}

export const FLUCHT = ['Hilfe!', 'Lauft!', 'Weg hier!', 'Rettet euch!', 'Nicht schon wieder!']
export const FLUCHT_KIND = ['Mama!', 'Papa!']
export const LEICHE = ['Da liegt ein Toter!', 'Mord! Hilfe!', 'Bei allen Heiligen!']
export const SCHRECK = ['Was war das?', 'Hast du das gehört?', 'Wer ist da?']
export const ESSEN = 'Ich esse gerade. Aber frag nur.'

// Ein Bettler verrät für eine Münze, was er auf der Straße gelernt hat. Alles davon stimmt.
export const GERUECHTE = [
  'Wer im Heu liegt, den findet keine Wache. Ich weiß das. Ich schlafe da.',
  'Bei Regen hören die Wachen schlechter, bei Nacht sehen sie schlechter. Bei beidem schlafen sie.',
  'Wirf einen Stein, und jede Wache schaut hin. Die sind wie Katzen.',
  'Wer sich duckt, ist leiser. Wer rennt, ist schneller. Wer beides will, wird erwischt.',
  'Die Wachen reden, wenn sie sich allein glauben. Man muss nur nah genug dran sein.',
  'Händler zahlen für Felle mehr als für Ausreden.',
  'Wer im Schatten steht, ist halb unsichtbar. Wer neben einer Fackel steht, ist doppelt zu sehen.',
]
