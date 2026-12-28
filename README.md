# ludvigr

Når du legger til nye filer: kjør `python3 verktoy/lag-filliste.py`, så blir de med når spillene lastes ned for bruk uten nett (se sw.js).

3 på rad: skriptet i `trepaarad/index.html` bygges fra `verktoy/trepaarad-kilde.js` med `sh verktoy/bygg-trepaarad.sh`, så det virker på eldre iPader. Endre i kildefila, ikke i index.html.

Bondegårdsspillet (`bondegard/`): spillreglene ligger i `index.html`, 3D-tegningen i `grafikk.js`, og Vask traktoren, Klipp sauen og Mal gjerdet i `smaaspill.js`, og bakeriet og butikkassa i `landsby.js`. Matboksen, bilen og salget i butikken ligger i `pakke.js`, hobbyverkstedet og huset i `verksted.js`, og juicespillet inne i presseriet i `saft.js`. Pizzaen lages i `pizza.js`, huset innredes i `innred.js`, og hestestellet i stallen ligger i `stell.js`. iOS 12 og eldre starter i lett modus, og spillet senker kvaliteten selv hvis det går tregt. `?lett` slår på lett modus, `?fps` viser bilder per sekund, `#flat` gir den flate tegningen uten 3D.

Den siste romeren (`/noricum/`): hentes direkte fra https://noricum.vercel.app gjennom `vercel.json`, så den er alltid lik siste versjon. Koden ligger i repoet Malundeby/Noricum. Ikke lag en mappe `noricum/` her, for da vises den i stedet.

Keiser Brølus (`/keiserbrolus/`): hentes direkte fra https://keiserbrolus.vercel.app gjennom `vercel.json`, så den er alltid lik siste versjon. Koden ligger i repoet Malundeby/Keiser-Br-lus. Ikke lag en mappe `keiserbrolus/` her, for da vises den i stedet.

Ludvig Racing 911 (`/racing911/`): hentes direkte fra https://ludvig-racing-911.vercel.app gjennom `vercel.json`, så den er alltid lik siste versjon. Koden ligger i repoet Malundeby/Lduvig-Racing-911, og push til main der setter den live. Ikke lag en mappe `racing911/` her, for da vises den i stedet.

Flysimulator (`flyplass/`, het før Flyplass 3D): spillet ligger i `index.html`, flymodellene i `fly.js` og cockpiten med takpanelet i `cockpit.js`. Avstanden mellom flyplassene styres av `WS`, og avstanden fra flyplass til by av `CITY_OFF`. `start.jpg` er bildet på lasteskjermen. `lib/` brukes også av Blokkverden og Matpakkespillet.

Flerspiller i Racing 911 bruker `api/r911.js` (rom med kode og delte spøkelsesrunder, nøkler «r911:» i databasen). Selve spillet kaller den fra `/racing911/`.

Ludd City: kortet på forsiden er en vanlig lenke til https://malundeby.github.io/Ludd-City/. Koden ligger i repoet Malundeby/Ludd-City.
