# Bogenschütze – Die Schatten von Valenfurt

Open-World-Action-RPG im Browser mit Three.js, React (JSX) und Vite.

*Ein Königreich im Schatten. Ein Bogenschütze gegen eine ganze Herrschaft. Eine Legende beginnt.*

Als Lorian Schattenfels entscheidest du selbst, wie du spielst: als lautloser Assassine, als meisterhafter Bogenschütze, als Krieger im offenen Kampf oder als Abenteurer, der die Welt erkundet. Das Fenster Fähigkeiten zeigt unter „Dein Weg“, welcher Spielweise du folgst (`charakter/spielstil.js`).

```
npm install
npm run dev
```

- `src/story/` – Texte und Kameraeinstellungen des Prologs
- `src/charakter/` – Lorians Steckbrief, Startausrüstung, kaufbare Ausrüstung und Läden
- `src/kapitel/` – je Kapitel eine Datei mit Orten, Aufgaben, Texten und Gegnern sowie der Bau der Karte
- `src/spiel/` – Spiellogik: Steuerung, Gegner, Tiere, Pfeile, Kollision, Natur, Feuer, Ton, Spielstand
- `src/three/` – Figuren, Posen und die Szenen für Titel und Prolog
- `src/components/` – Oberfläche
- `src/quests/` – Haupt- und Nebenquests je Kapitel

## Spielziele

| Ziel | Im Spiel |
|---|---|
| Frei erkundbare 3D-Open-World | Zehn offene Gebiete (Wald, Dörfer, Moor, Klamm, Hauptstadt, Festungen) und Lorians Versteck. Man reist über die Weltkarte zwischen ihnen. |
| Spielbarer Hauptcharakter | Lorian Schattenfels, Steckbrief in `charakter/lorian.js` |
| Realistisches Bogenschießen | Spannen, Zielen, Flugbahn mit Schwerkraft, Wind treibt Pfeile ab, Pfeile aufsammeln |
| Bogen- und Pfeiltypen | Jagd-, Lang-, Kriegs-, Komposit- und Meisterbogen, Armbrüste; sieben Pfeilarten |
| Schwertkampf und Dolche | Schwerter, Jagd- und Schattendolch, Blocken, Ausweichen, Angriffe aus dem Hinterhalt |
| Schleichen | Ducken, Schatten, Geräusche, Sichtkegel, Ablenkung, Leichen verstecken, Fluchtwege |
| Intelligente Gegner | Streifen, Verdacht, Suche, Alarm, Verstärkung, Wachwechsel, Nachtwache |
| Lebendige NPCs | Tagesablauf mit Arbeit, Essen, Gesprächen und Schlaf, Reaktionen, Gerüchte |
| Große Hauptstadt | Valenfurt (Kapitel 7) mit Vierteln, Markt, Kathedrale und Toren |
| Dörfer und Festungen | Schattenhain, Flussdorf, Eisenklamm, Kerker, Palast, Schwarzburg, Dörfer in Kapitel 9 |
| Haupt- und Nebenmissionen | 30 Hauptquests, Nebenquests in jedem Gebiet, Tagebuch (J) |
| Inventar und Ausrüstung | Inventar (I), Ausrüstung im Pausenmenü |
| Fähigkeiten und Levelsystem | Vier Fähigkeitsbäume, Stufe bis 50, 144 Herausforderungen |
| Crafting und Handel | Pfeile, Fallen und Tränke herstellen, Waffen verbessern, Händler in Dörfern und Stadt |
| Ausbaubares Versteck | Acht Ausbauten, Lager, Stationen (Gebiet 0) |
| Dynamisches Wetter | Sonne, Wolken, Nebel, Regen, Gewitter, Schnee, Sturm |
| Tag-Nacht-Wechsel | Ein Spieltag dauert 30 Minuten, acht Tageszeiten |
| Speichersystem | Mehrere Speicherplätze, automatisches Speichern |
| Geschichte mit Entscheidungen | Zehn Kapitel mit Zwischenfilmen. Entscheidungen wie die Verhandlung mit der Roten Schar, das Urteil über Malrec und wer die Krone trägt bestimmen den Abspann (`kapitel/enden.js`) |

## Technik

Browserbasiertes 3D-Spiel. Alle Modelle, Texturen, Geräusche, Musik und Bewegungen werden im Code erzeugt; es gibt keine Dateien unter `public/` außer dem Favicon.

| Technologie | Aufgabe |
|---|---|
| Three.js | 3D-Welt, Beleuchtung, Schatten und Rendering |
| React (JSX) | Menüs, HUD und alle Fenster |
| Vite | Entwicklungsserver und Build |
| HTML | Grundgerüst (`index.html`) |
| CSS | Design von Menüs und HUD (`src/stile.css`, `src/components/spiel.css`) |
| JavaScript | Spiellogik und Steuerung |

## Wo welches System liegt

**3D-Welt**
- Gelände und Landschaften: `spiel/landschaft.js`, `spiel/natur.js`, die Karten in `kapitel/`
- Gebäude und Burgen: `spiel/bauwerke.js`, `burgbauten.js`, `stadtbauten.js`, `dorfbauten.js`, `palastbauten.js`, `kriegsbauten.js`, `moorbauten.js`, `waldbauten.js`
- Wälder und Vegetation: `spiel/natur.js` (Bäume, Büsche, Gras)
- Wasser und Flüsse: `spiel/wasser.js`
- Beleuchtung, Schatten, Wetter: `spiel/himmelslauf.js`, `spiel/grafik.js`, `spiel/feuer.js`

**Spieler**
- Third-Person-Bewegung und Kamera: `spiel/spiel.js`
- Figuren und Animationen: `three/figuren/` (Lorian, Leute, Tiere, Waffen, Posen)
- Bogenschießen: `spiel/pfeile.js`, `charakter/bogen.js`
- Nahkampf: `spiel/nahkampf.js`, `charakter/klingen.js`
- Schleichen: `spiel/schleichen.js`, `spiel/verstecke.js`

**KI**
- Tagesabläufe der Bewohner: `spiel/alltag.js`, `spiel/bewohner.js`
- Patrouillen, Sicht- und Hörsystem, Kampf, Alarm und Suche: `spiel/gegner.js`
- Verbündete, Fraktionen, Tiere: `spiel/verbuendete.js`, `spiel/fraktionen.js`, `spiel/wildtiere.js`

**Spielsysteme**
- Questverwaltung: `spiel/quests.js`, `spiel/aufgaben.js`, `quests/`
- Inventar und Crafting (Lagerfeuer): `charakter/handwerk.js`, `components/Inventar.jsx`
- Charakterentwicklung: `charakter/koennen.js`, `components/Koennen.jsx`
- Handel: `charakter/ausruestung.js`, `components/Handel.jsx`
- Speichersystem: `spiel/spielstand.js`, `components/Speicherplaetze.jsx`
- Tag-Nacht-Zyklus und Wetter: `spiel/himmelslauf.js`
- Ton und Musik: `spiel/ton.js`, `spiel/musik.js`

**Oberfläche** (`src/components/`)
- Hauptmenü: `Titelbild.jsx`
- HUD: `Spielansicht.jsx`, `Minimap.jsx`
- Inventar und Ausrüstung: `Inventar.jsx`
- Karte: `Spielansicht.jsx` (Gebietskarte), `Weltkarte.jsx` (Reisen)
- Questtagebuch: `Tagebuch.jsx`
- Einstellungen: `Optionen.jsx`
