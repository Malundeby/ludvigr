# Julenissen på Maihaugen: plan

Bestemt 30. november 2026 i samtale med Ludvigs forelder (oppdatert kl. 19.30 med alle avklaringer). Denne planen gjelder foran PLAN.md der de to er uenige.
Byggingen gjøres i trinn. Hvert trinn testes i nettleseren og legges ut før det neste begynner.

## Hva som finnes i dag (30. november)

- Maihaugenspillet på ludvigr.vercel.app/maihaugenspillet, i repoet Malundeby/ludvigr, mappen maihaugenspillet. Endringer legges ut ved push til main, og Vercel bygger selv.
- Hovedperson: Nissen Nils, med rød lue, hvitt skjegg og røde votter. Han er tegnet ovenfra (MG.draw.boy i games/common.js og #boy i index.html) og forfra (MG.draw.nils).
- 6 kart i 2 x 3: Nybygda og Ludvigs bygd øverst, Byen og Setrene i midten, Bygda sør og Bygda nord nederst.
- Minispill: fiske, ved, labyrint (eplejakten), hest og kjerre, billettluka, post (45 sekunder), stol, leker, hytte, ender, ro og fisk (fri roing), høner, regnekamp, pinnsvinet og eplene (med bøtte, baker og eplepai), bilrace.
- Energibar: hvert spill koster 20 energi. Knappen «Regn for energi» åpner games/energi.js. Mat, drikke og do er fjernet.
- Gule skilt betyr spill. Kiosk og utedo er fjernet fra kartet.
- Felles grafikkverktøy i games/common.js: gress, vann, himmel, fjell, trær, tre, partikler og vignett. Bruk dem i alle nye spill.
- Toppliste per spill (topp 10, felles for alle spillere) vises etter hvert spill.
- Arbeidsregler: test i Playwright og ta skjermbilder før push. Ingen regnestykker inne i vanlige spill (api.ask hoppes over når host.noMath er satt).

## Historien

- Spillet heter **Julenissen på Maihaugen**. Startskjermen får ny tittel, gjerne med sleden i bakgrunnen.
- Når en spiller starter sitt spill for første gang, vises en animasjon på omtrent 10 sekunder: julenissens slede flyr over Maihaugen om natta med reinsdyr foran, slingrer, krasjer i en snøfonn, og delene fyker utover. Til slutt vises den ødelagte sleden og teksten: «Julenissens slede har krasjet på Maihaugen! Hjelp Nissen Nils med å finne alle 24 delene før julaften.»
- Animasjonen tegnes på canvas inne i spillet (ikke videofil), med samme figurer og stil som resten. Den kan ses igjen fra sledeverkstedet.
- Man spiller som **Nissen Nils**, som hjelper julenissen. Julenissen står i sledeverkstedet, gir oppdrag, gir hint og blir glad hver gang man kommer med en del.
- Når alle 24 delene er på plass: avslutning der sleden letter og flyr over Maihaugen, julenissen takker, og man får et diplom. Etterpå kan man spille videre som før.
- Musikk: rolig julemusikk med bjeller, laget i nettleseren slik musikken er i dag. Kan slås av som før.

## Felles verden, egen fremgang

- Alle spillerne er i den samme verdenen. De ser hverandre på kartet og kan spille sammen (regnekamp, bilrace og gjemsel).
- Fremgangen er separat for hver spiller (L, K, Ø, M, V), med én lagring hver: egne penger, egne deler, egne medaljer, egen topp 5 per spill, egen energi og egne hint.
- Bygg står i den felles verdenen. Alle ser dem, merket med byggerens bokstav. Man betaler med egne penger og kan bare rive det man har bygget selv.
- **Ny start 1. desember:** alle fem spillerne starter helt på nytt med krasjanimasjonen. Penger, stjerner og bygg fra før slettes. De felles topplistene nullstilles. Byggene i Ludvigs bygd forsvinner når den blir Barnas gård.
- **Nytt spill:** knapp i en innstillingsmeny. Krever to trykk, så ingen sletter fremgangen ved et uhell. Viser krasjanimasjonen på nytt.

## Kartet: 3 x 3

| | Venstre | Midten | Høyre |
|---|---|---|---|
| Øverst | Nybygda: fri bygging | Barnas gård | Julemarkedet |
| Midten | Byen | **Nissens verksted** (sledeverksted og energisenter) | Setrene og Breisjøen |
| Nederst | Bygda sør | OL-parken | Bygda nord |

- Nye kart: Barnas gård (erstatter Ludvigs bygd), Julemarkedet, Nissens verksted, OL-parken.
- Byen og Setrene ligger på hver sin side av verkstedet. Breisjøen henger fortsatt sammen mellom Setrene og Bygda nord.
- Overgangene mellom kartene må stemme: stier møtes på kantene.
- Nye kart tegnes som SVG i samme stil som de andre, med ujevne former, stein, gress og trær. Bilder lages med verktoy/lag-kartbilder.sh.

## Vinter

- Hele Maihaugen blir vinter: snø på tak og bakke, snø i trærne, frosne kanter på vannet og julelys i vinduene.
- Gjøres med et snølag over kartbildene (og i minispillene der det passer), ikke ved å tegne alt på nytt. Fiske og roing kan beholde åpent vann.
- Lett modus for eldre iPad skal fortsatt være rask.

## Styring

- Styrespaken (rundingen) fjernes på alle enheter.
- Trykk eller dobbelttrykk: Nils går dit selv og finner veien (routeTo/startRoute finnes).
- Hold fingeren nede: Nils går mot fingeren så lenge man holder, og følger når fingeren flyttes.
- Piltaster og WASD virker fortsatt på PC.
- Ingen synlige ringer eller markører når Nils går av seg selv.

## Energi

- Energibaren blir værende. Den rommer 100, og hvert spill koster 20, altså 5 spill på full bar.
- Når det bare er igjen til 2 spill (under 40): advarsel «Energien er snart tom! Dra til Nissens verksted.»
- Trykk på energiknappen: Nils går av seg selv til energisenteret.
- Energi fås bare i energisenteret. Hvert riktige svar gir 20 energi, altså nok til ett spill, slik at det blir én regneoppgave per spill. Spillene der koster ikke energi:
  1. **Regnestua:** pluss og minus (det som finnes i games/energi.js).
  2. **Mønsterrommet:** «hva kommer etter?» med farger, former og tall. Blir vanskeligere etter hvert.
  3. **Vekta:** legg lodd på vektskåla til begge sider veier like mye.
  4. **Regnekampen** flytter hit fra Skolestua. Den gir energi for hvert riktige svar, også når man spiller mot søsken.
- Nivået tilpasser seg spilleren, slik mathResult gjør i dag.

## Penger

- Parkkassa fjernes. Alle penger er spillerens egne, også fra billettluka.
- Penger brukes til to ting: slededeler i sledeverkstedet og å bygge.
- Delene må ikke bli så dyre at det ikke er råd til å bygge.

## De 24 slededelene og julekalenderen

- **24 deler totalt**, én for hver dag fram mot julaften. Sleden i verkstedet viser hvilke som er på plass, og fylles ut del for del.
- **Kalendergrensen:** man kan aldri ha flere deler enn datoen i desember. 1. desember maks 1 del, 2. desember maks 2, og så videre. Finner man ingen del en dag, kan man ta igjen dagen etter (to deler den dagen). Sleden blir derfor ferdig tidligst på julaften.
- Når grensen er nådd: medaljer og funn registreres som vanlig, men delen «venter» hos julenissen og leveres så snart datoen tillater det. Julenissen sier for eksempel «Den tar vi i morgen!».
- Etter 24. desember gjelder ingen grense, slik at den som starter senere, kan spille i sitt eget tempo.
- **Fordeling:**
  - **7 deler kjøpes** i sledeverkstedet. Prisene øker jo flere man har.
  - **7 deler er gjemt** rundt på kartet. De glitrer svakt og finnes ved å gå rundt.
  - **10 deler vinnes** med gull i 10 ulike spill.
- Julenissen gir **ett gratis hint om dagen** om hvor en gjemt del er, for eksempel «noe glitrer ved Breisjøen». Flere hint koster penger.
- Delene har navn og egen tegning: meier, sete, lykt, sekk, seletøy, bjeller, ratt, stjernestøv, maling og så videre.

## Medaljer og rekorder

- **Stjernene erstattes av medaljer.** Telleren «BESØKT 0/21 ⭐» blir «DELER 4/24».
- Hvert spill har en **topp 5** for hver spiller. Fra start er den fylt med rekorder satt av datamaskinen, med morsomme navn, for eksempel Rudolf Rødnese, Pepperkake-Per, Trollet Tobias, Snømannen Sven og Bestemor Rakett.
- Plass 1 gir **gull**, plass 2 **sølv** og plass 3 **bronse**.
- Første gang i hvert spill: bronse gir 10 kroner, sølv 20 og gull 30. Gull i et av de 10 delespillene gir i tillegg slededelen.
- Rekordene stilles slik at bronse klares på første eller andre forsøk, sølv etter litt øving, og gull først når man er virkelig god. Juster etter at Ludvig har prøvd.
- **Alle spill trenger et poeng som viser hvor flink man er.** Spill der alle ender likt i dag (blant annet leker, hytte og stol), får noe å konkurrere på: tid, treff på rad eller antall uten feil. Gå gjennom spillene ett og ett.
- Bilracet er med i jakten på deler. Gull er å slå datamaskinens rekordtid.
- Den felles topplisten for familien kan beholdes ved siden av, men medaljer regnes ut fra spillerens egen topp 5.

## Nye spill

- **OL-parken:** skihopp (fart i unnarennet, trykk på hoppkanten, balanse i lufta, lengde gir poeng) og bobbane (svingete isbane sett bakfra, len deg i svingene).
- **Barnas gård:** mate strutser (strutsene stikker hodet opp av hull, gi mat til riktig struts før den dukker ned, ellers stjeler de maten) og skogsbil på skogsløypa (bygg på motoren til hest og kjerre, men raskere, med humper, hopp og kjegler).
- **Julemarkedet:** pepperkakebaking (stikk ut figurer og pynt med glasur før tida går ut) og gavepakking (gi riktig gave til riktig ønskeliste i en kø som går raskere og raskere).

## Endringer i spillene (tilbakemelding fra Ludvig)

Målet er at alle spill krever ferdighet og gir et poeng som kan gi medaljer.

- **Lag en stol (Håndverkskvartalet):** en kunde bestiller en bestemt stol på en tegning, for eksempel «blå stol med 3 spiler». Tre steg:
  1. Sag på merket: en strek på planken, og man må stoppe saga nøyaktig der. Bom gir for kort eller for langt bein, og stolen vakler.
  2. Spikre: hammeren svinger, og man trykker når den treffer spikerhodet. Bom gir bøyd spiker.
  3. Mal etter mønster: mal innenfor strekene, og søl trekker fra.
  Poengene er hvor lik stolen ble bestillingen.
- **Finn lekene (Dronning Sonjas barndomshjem):** på tid, 60 sekunder. En ny leke dukker opp på et nytt gjemmested så fort man finner en. Poengene er hvor mange man fant.
- **Pinnsvinet og eplene:** trillebåra har alltid en liten teller (for eksempel 3/5). Når den er full, får den en haug med epler som renner over, et rødt FULL-skilt, og den rister litt. Pilen og teksten øverst blir værende.
- **Bygg en hytte:** byggetegning. Hytta vises som en skygge, og man drar riktige deler på plass: stokker i ulike lengder, vinduer, dør, takplater og pipe. Delene smekker på plass når de er nær riktig sted. På tid. Hyttene blir større og vanskeligere for hver runde. Poengene er tid.
- **Fang hønene:** man styrer Nils med fingeren, og hønene løper vekk fra ham. Man må gjete dem inn døra til hønsehuset ved å komme fra riktig side. Hanen er raskest. På høyere nivå kommer en rev snikende, som må jages bort før den tar en høne. Poengene er hvor fort alle er inne.
- **Eplejakten (frukthagen):** start oppe til venstre og mål nede til høyre. Målet er alltid åpent, og banen er ferdig når man går i mål. Hvert eple gir poeng, og tida trekker fra, så man velger selv om man tar en omvei for flere epler. Biene og honningen er som før.

## Bygging

- Nybygda: fri bygging med det som finnes i dag, uten kiosk og utedo.
- Barnas gård: dyr (gris, sau, høne, struts), gjerder og høystakk.
- Julemarkedet: boder, juletre, lysslynger og snømann.
- Priser fra 10 til 60 kroner. Delene i verkstedet må ikke bli så dyre at det ikke er råd til å bygge.

## Annet som er bestemt

- Hus uten spill er bare hus, og det kommer ikke opp noe kort.
- Kofta til Nils er alltid rød. Spillerne skilles på bokstaven over hodet.
- Godtatt: utropstegn som spretter over spill man ikke har prøvd, medaljer på skiltene, og gnister rundt huset når Nils er i nærheten.

## Ikke avklart

- Hvilke 10 spill som gir deler for gull, og hvilke 7 steder delene er gjemt. Velg dem når poengene i alle spill er klare.
- Nøyaktige priser på delene og byggene. Juster etter testing.

## Rekkefølge

Mål: trinn 1 til 4 ferdig og spillbart til 1. desember. Resten kommer utover i desember, slik at det skjer noe nytt underveis.

1. Fingerstyring uten styrespak. Egne penger uten parkkasse. Advarsel om energi og tur til verkstedet. Hus uten spill gir ikke kort.
2. Navnet «Julenissen på Maihaugen», ny startskjerm, krasjanimasjonen, julemusikk og ny lagring med historien. Nytt spill i innstillinger. Ny start for alle fem spillerne.
3. Kartet i 3 x 3 med Nissens verksted: sledeverkstedet (sleden, kjøp av deler, hint) og energisenteret med Regnestua, Mønsterrommet, Vekta og Regnekampen. Felles bygg med egne penger.
4. Medaljer i stedet for stjerner, topp 5 med datamaskinens rekorder, poeng i alle spill, slededeler for gull, gjemte deler på kartet og julekalendergrensen. De små endringene fra tilbakemeldingen tas her: finn lekene på tid, full trillebår og eplejakten med start og mål.
5. De store endringene fra tilbakemeldingen: ny stol, ny hytte og nye høner.
6. Vinter på Maihaugen.
7. OL-parken med skihopp og bob.
8. Barnas gård med struts, skogsbil og ting å bygge.
9. Julemarkedet med pepperkakebaking, gavepakking og ting å bygge.
10. Avslutningen med sleden som flyr og diplomet.
11. Justering av rekorder og priser.
