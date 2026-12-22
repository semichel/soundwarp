# Neon Swarm

[Spela på GitHub Pages](https://semichel.github.io/soundwarp/)

Dra för att styra skeppet. Det skjuter automatiskt. På dator fungerar även piltangenter och WASD. Aktivera NOVA med knappen eller mellanslag. P pausar.

Fiender anländer kontinuerligt. Gyllene vakter absorberar fyra träffar åt närliggande skepp. Vid varje nivå väljer du en av tre uppgraderingar. Sprängkärna erbjuds alltid vid första valet. Uppgraderingarna varar tills du dör.

Verkstaden sparar skrot och fem permanenta uppgraderingar i webbläsarens localStorage. De följer inte med mellan enheter. Köp gäller från nästa start. Vanliga fiender ger 1 skrot, vakter 2 och titaner 20.

## Vektor

[Spela Vektor](https://semichel.github.io/soundwarp/?mode=vector) med ett av tre skepp. Håll fiender i siktfältet i 0,2 sekunder. Tryck Puls eller Shift för att flytta skeppet i sidled och rensa skott. Efter 25 sekunder väljer skeppets position nästa sektor när nedräkningen når noll. Frost sänker farten på nya fiendeskott. Smedjan ger mer XP och tätare eld. Lägena delar verkstad men har separata rekord.

## Utveckling

Kör `python3 -m http.server 8000 --directory dist` och öppna http://localhost:8000/.
Kör `node check-neon.mjs` med Node 24 för att testa spellogiken.

- `dist/config.js` styr balans, färger och nivåval.
- `dist/game.js` hanterar kontinuerlig förstärkning, XP, bossar, skott och kollisioner.
- `dist/debris.js` delar upp fiendens pixlar i roterande fragment med kollisioner. Splitter ger skada efter ett aktivt nivåval. Sprängkärna ger områdesskada i upp till fyra kedjeled.
- `dist/graphics.js` ritar skepp, fiender och partiklar på Canvas 2D.
- `dist/particles.js` kör WebGL 2-effekter med upp till 150 000 GPU-partiklar per bildruta. Räknaren inkluderar även partiklar som hamnar utanför skärmen.
- `dist/audio.js` skapar ljudeffekter.
- `dist/main.js` hanterar styrning, menyer, rekord och bildfrekvens.
- `dist/index.html` och `dist/style.css` definierar gränssnittet.

Källkoden ligger på master. Publicera innehållet i dist direkt i roten på gh-pages och behåll .nojekyll. Inget byggsteg krävs.

## Balans

Första valet kräver 180 XP. Nästa nivå kostar 180 + 60n + 5n² där n är antalet redan vunna nivåer. Vanliga fiender ger 10 XP, vakter 15 och titaner 50 före verkstadsbonus. Överskott följer med till nästa nivå.

Kör `node balance.mjs 15` för att jämföra nya skepp med fullt uppgraderade skepp över 15 fasta slumpfrön per grupp. Testpiloten prioriterar närmaste front, väjer för skott och använder NOVA direkt. Nivåerna vid 60, 120 och 180 sekunder gäller överlevande skepp. Tiden gäller aktiv speltid och simuleringen avslutas senast efter 180 sekunder.

Balansen är egen. Referenser för nivåkurvor och XP-belöningar är [Brotato](https://brotato.wiki.spellsandguns.com/Experience) och [20 Minutes Till Dawn](https://20minutestilldawn.wiki.gg/wiki/XP).
