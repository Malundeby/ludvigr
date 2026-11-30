# Julenissen på Maihaugen: plan

Bestemt 30. november 2026 i samtale med Ludvigs forelder. Denne planen gjelder foran PLAN.md der de to er uenige.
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

- Spillet heter **Julenissen på Maihaugen**.
- Når en spiller starter sitt spill for første gang, vises en animasjon på omtrent 10 sekunder: julenissens slede flyr over Maihaugen om natta med reinsdyr foran, slingrer, krasjer i en snøfonn, og delene fyker utover. Til slutt vises den ødelagte sleden og teksten: «Julenissens slede har krasjet på Maihaugen! Hjelp Nissen Nils med å finne og kjøpe alle 30 delene.»
- Animasjonen tegnes på canvas inne i spillet (ikke videofil), med samme figurer og stil som resten. Den kan ses igjen fra sledeverkstedet.
- Man spiller som **Nissen Nils**, som hjelper julenissen. Julenissen står i sledeverkstedet, gir oppdrag og blir glad hver gang man kommer med en del.
- Når alle 30 delene er på plass: avslutning der sleden letter og flyr over Maihaugen, julenissen takker, og man får et diplom. Etterpå kan man spille videre som før.
- Det skal ta flere timer å bli ferdig.

## Lagring

- Én lagring per spiller (L, K, Ø, M, V). Hver har sitt eget spill: egne penger, egne deler, egne medaljer, egen energi og egne bygg.
- Første gang en spiller starter (eller etter «Nytt spill» i et meny/innstillinger, med bekreftelse), vises krasjanimasjonen.
- Gamle lagringer: start historien fra begynnelsen, men behold pengene.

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

- Energibaren blir værende. Hvert spill koster 20.
- Under 40 energi: advarsel «Energien er snart tom! Dra til Nissens verksted.»
- Trykk på energiknappen: Nils går av seg selv til energisenteret.
- Energi fås bare i energisenteret, ved tre logiske spill. De koster ikke energi, de gir energi:
  1. **Regnestua:** pluss og minus (det som finnes i games/energi.js).
  2. **Mønsterrommet:** «hva kommer etter?» med farger, former og tall. Blir vanskeligere etter hvert.
  3. **Vekta:** legg lodd på vektskåla til begge sider veier like mye.
- Nivået tilpasser seg spilleren, slik mathResult gjør i dag.

## Penger

- Parkkassa fjernes. Alle penger er spillerens egne, også fra billettluka.
- Penger brukes til to ting: slededeler i sledeverkstedet og å bygge.
- Delene må ikke bli så dyre at det ikke er råd til å bygge.

## De 30 slededelene

- 30 deler totalt. Sleden i verkstedet viser hvilke som er på plass, og fylles ut del for del.
- Forslag til fordeling (juster når spillene er klare):
  - 10 deler kjøpes i sledeverkstedet. Prisene øker jo flere man har.
  - 17 deler vinnes med **gull** i ulike spill. Ett spill, én del, slik at alle spillene trengs.
  - 3 deler er gjemt på kartet (glitrer svakt). Man finner dem ved å gå rundt.
- Delene har navn og egen tegning: meier, sete, lykt, sekk, seletøy, bjeller, ratt, stjernestøv, maling og så videre.

## Medaljer og rekorder

- Hvert spill har en **topp 5** for hver spiller. Fra start er den fylt med rekorder satt av datamaskinen, med morsomme navn, for eksempel Rudolf Rødnese, Pepperkake-Per, Trollet Tobias, Snømannen Sven og Bestemor Rakett.
- Plass 1 gir **gull**, plass 2 **sølv** og plass 3 **bronse**. Gull første gang i et spill gir slededelen for det spillet. Sølv og bronse gir litt ekstra penger første gang.
- Datamaskinens rekorder må stilles slik at gull krever øving. Bronse skal være lett å få, gull vanskelig.
- Den felles topplisten for familien kan beholdes ved siden av, men medaljer regnes ut fra spillerens egen topp 5.

## Nye spill

- **OL-parken:** skihopp (fart i unnarennet, trykk på hoppkanten, balanse i lufta, lengde gir poeng) og bobbane (svingete isbane sett bakfra, len deg i svingene).
- **Barnas gård:** mate strutser (strutsene stikker hodet opp av hull, gi mat til riktig struts før den dukker ned, ellers stjeler de maten) og skogsbil på skogsløypa (bygg på motoren til hest og kjerre, men raskere, med humper, hopp og kjegler).
- **Julemarkedet:** tema og spill er ikke bestemt. Forslag: pepperkakebaking, julegavepakking eller hjelpe reinsdyrene.

## Annet som er bestemt

- Hus uten spill er bare hus, og det kommer ikke opp noe kort.
- Kofta til Nils er alltid rød. Spillerne skilles på bokstaven over hodet.
- Byggingen: fri bygging i Nybygda. Barnas gård og Julemarkedet har tema, og ting man kan bygge der passer til temaet. Kiosk og utedo fjernes fra det man kan bygge.
- Forslag som er godtatt: utropstegn som spretter over spill man ikke har prøvd, stjerner eller medaljer på skiltene, og gnister rundt huset når Nils er i nærheten.

## Ikke avklart

- Hva man skal kunne bygge for pengene, og hva det koster.
- Spillene på Julemarkedet.
- Nøyaktig fordeling av de 30 delene, og priser.

## Rekkefølge

1. Fingerstyring uten styrespak. Egne penger uten parkkasse. Advarsel om energi og tur til verkstedet. Hus uten spill gir ikke kort.
2. Navnet «Julenissen på Maihaugen», krasjanimasjonen og lagring med historien.
3. Kartet i 3 x 3 med Nissens verksted: sledeverkstedet (sleden, kjøp av deler) og energisenteret med Regnestua, Mønsterrommet og Vekta.
4. Medaljer og topp 5 med datamaskinens rekorder. Slededeler for gull. Gjemte deler på kartet.
5. Vinter på Maihaugen.
6. OL-parken med skihopp og bob.
7. Barnas gård med struts og skogsbil.
8. Julemarkedet.
9. Avslutningen med sleden som flyr og diplomet.
10. Justering av rekorder og priser, slik at det tar flere timer.
