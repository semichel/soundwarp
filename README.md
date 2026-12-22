# Neon Swarm

[Spela på GitHub Pages](https://semichel.github.io/soundwarp/)

Dra för att styra skeppet. Det skjuter automatiskt. På dator fungerar även piltangenter och WASD. Aktivera NOVA med knappen eller mellanslag. P pausar.

## Utveckling

Kör `python3 -m http.server 8000 --directory dist` och öppna http://localhost:8000/.
Kör `node check-neon.mjs` med Node 24 för att testa spellogiken.

- `dist/config.js` styr balans, färger och powerups.
- `dist/game.js` hanterar vågor, bossar, skott och kollisioner.
- `dist/debris.js` delar upp fiendens pixlar i roterande fragment med kollisioner. Två träffar ger en skada, med upp till fyra kedjeled.
- `dist/graphics.js` ritar skepp, fiender och partiklar på Canvas 2D.
- `dist/particles.js` kör WebGL 2-effekter med upp till 150 000 GPU-partiklar per bildruta. Räknaren inkluderar även partiklar som hamnar utanför skärmen.
- `dist/audio.js` skapar ljudeffekter.
- `dist/main.js` hanterar styrning, menyer, rekord och bildfrekvens.
- `dist/index.html` och `dist/style.css` definierar gränssnittet.

Källkoden ligger på master. Publicera innehållet i dist direkt i roten på gh-pages och behåll .nojekyll. Inget byggsteg krävs.
