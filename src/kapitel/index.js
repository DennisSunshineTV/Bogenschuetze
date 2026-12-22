import * as kapitel1 from './kapitel1.js'
import * as kapitel2 from './kapitel2.js'
import * as kapitel3 from './kapitel3.js'
import * as kapitel4 from './kapitel4.js'
import * as kapitel5 from './kapitel5.js'
import * as kapitel6 from './kapitel6.js'
import * as kapitel7 from './kapitel7.js'
import * as kapitel8 from './kapitel8.js'
import * as kapitel9 from './kapitel9.js'
import * as kapitel10 from './kapitel10.js'
import { dunkelwald } from './dunkelwald.js'
import { eisenklamm } from './eisenklamm.js'
import { endeFilm } from './enden.js'
import { flussdorf } from './flussdorf.js'
import { hauptstadt } from './hauptstadt.js'
import { kerker } from './kerker.js'
import { nachtfels } from './nachtfels.js'
import { nebelmoor } from './nebelmoor.js'
import { palast } from './palast.js'
import { schattenhain } from './schattenhain.js'
import { schwarzburg } from './schwarzburg.js'
import * as versteck from './versteck.js'
import { waldversteck } from './waldversteck.js'

/** Alle fertigen Kapitel. baue() erzeugt die Karte. */
export const KAPITEL_LISTE = [
  { ...kapitel1, baue: schattenhain },
  { ...kapitel2, baue: dunkelwald },
  { ...kapitel3, baue: flussdorf },
  { ...kapitel4, baue: eisenklamm },
  { ...kapitel5, baue: nebelmoor },
  { ...kapitel6, baue: kerker },
  { ...kapitel7, baue: hauptstadt },
  { ...kapitel8, baue: palast },
  { ...kapitel9, baue: nachtfels },
  { ...kapitel10, baue: schwarzburg, endeFilm },
]

/** Lorians Versteck: ein eigenes Gebiet mit der Nummer 0, kein Kapitel. Frei ab Kapitel 2. */
export const VERSTECK = { ...versteck, baue: waldversteck }
export const VERSTECK_AB = 2

export const kapitelNummer = (nummer) => (nummer === 0 ? VERSTECK : KAPITEL_LISTE[nummer - 1])
