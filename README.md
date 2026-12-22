# Solrift

[Spela kampanjen](https://semichel.github.io/soundwarp/)

Dra skeppet eller styr med WASD eller piltangenter. Kanonen skjuter automatiskt. Håll fiender i siktfältet för att låsa bågspolen. Rusning eller mellanslag gör en undanmanöver i sidled. Pausa med P eller Escape.

Kampanjen har fyra banor med egna formationer och bossar. Välj en modul efter 15 och 34 sekunder. Bossen anländer efter 50 sekunder och reparerar då två av skeppets liv upp till max. Modulerna följer med till nästa bana. Varje besegrad delboss sparar nästa startpunkt lokalt i webbläsaren. Efter slutsegern kan man spela om sista banan eller börja om.

| Bana | Boss | Taktik |
|---|---|---|
| Korallhamnen | Krabbvakten | Flytta dig mellan salvorna. |
| Glasklyftan | Prismavingen | Lämna ljusfältet och sök en lucka i projektilringarna. |
| Askbältet | Slaggormen | Väj för meteoriter och lämna laserlinjen. |
| Solporten | Kronhjärtat | Undvik solminorna och växla mellan tidigare taktiker. |

## Utveckling

Kör `python3 -m http.server 8000 --directory dist`. Öppna http://localhost:8000/. Kör `node check-flight.mjs` med Node 24 för en automatiserad kampanj med fast slumpfrö. GitHub Pages använder innehållet i dist i roten på gh-pages.

- campaign.js innehåller strider, bossar, faror och moduler.
- art.js och render.js ritar pixelmotiv, banor och spelinformation.
- pilot.js hanterar styrning, menyer och sparpunkter.
- audio.js skapar ljudeffekterna.
