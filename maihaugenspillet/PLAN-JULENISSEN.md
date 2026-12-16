# Julenissen på Maihaugen: fullstendig plan

Samlet 30. november 2026 kl. 22 fra hele samtalen med Ludvigs forelder. Denne planen gjelder foran PLAN.md der de to er uenige.
Alt som står her er bestemt, med mindre det står «forslag» eller står under «Ikke avklart».

## Slik jobber du med planen

- Repo: Malundeby/ludvigr, mappen maihaugenspillet. Spillet ligger på ludvigr.vercel.app/maihaugenspillet. Push til main legger det ut, og Vercel bygger selv på omtrent ett minutt.
- Bygg ett trinn om gangen (se Rekkefølge). Etter hvert trinn: test i nettleseren med Playwright, ta skjermbilder i iPad-størrelse (1180 x 820) og mobil (390 x 844 og 844 x 390), sjekk at det ikke kommer feil i konsollen, push, og vent til Vercel melder success.
- Bruk det felles grafikkverktøyet i games/common.js (gress, jord, tre, vann, himmel, fjell, trær, busker, skygger, gloss, vignett og partikler i api.fx) i alt nytt, så stilen blir lik.
- Lett modus (body.lett) for eldre iPad skal fortsatt gå raskt. Statiske flater tegnes én gang med D.tex.
- Tekst i spillet: korte setninger med store bokstaver. Stemmen leser bare opp når man trykker på en høyttalerknapp.
- Ingen regnestykker inne i vanlige spill. All regning skjer i energisenteret.

## Hva som finnes i dag (30. november kl. 22)

- Hovedperson: Nissen Nils, med rød lue, hvitt skjegg, røde votter og kofte. Ovenfra: MG.draw.boy i games/common.js og #boy i index.html. Forfra: MG.draw.nils (brukes i vedhogging og billettluka). Kofta har i dag spillerens farge. Den skal bli rød for alle.
- 6 kart i 2 x 3: Nybygda og Ludvigs bygd øverst (byggekart), Byen og Setrene og Breisjøen i midten, Bygda sør og Bygda nord nederst.
- Spill og steder (GAMES i index.html): Postmuseet 1 post, Håndverkskvartalet 3 stol, Dronning Sonjas barndomshjem 4 leker, OL-museet 5 bilrace, Åseng 8 ved, Øygardssetra 9 pinnsvinet og eplene, Hyttegrenda 10 hytte, Nordre tjernet 12 ender, Skolestua 13 regnekamp, Prestegarden 14 eplejakten, Fiskevollen 16 fiske, Breisjøen 17 ro og fisk, Øygarden 18 høner, Bjørnstad 19 hest og kjerre, Billettluka 21 billetter.
- Energibar: hvert spill koster 20 energi. Knappen «Regn for energi» åpner games/energi.js (opptil 6 stykker, 15 energi for rett på første forsøk og 8 på andre). Mat, drikke og do er fjernet.
- Gule skilt betyr spill, og andre steder har vanlige navneskilt. Kiosk og utedo er borte fra kartet.
- Storkartet har filtrene Spill og Spillere, små knapper for Gjemsel og Toppliste, og et kryss for å lukke.
- Toppliste (topp 10, felles) vises etter hvert spill.
- Ro og fisk er fri roing på Breisjøen med fisking. Postspillet varer i 45 sekunder. Pinnsvinet har trillebår med plass til 5, bøtte, baker og eplepai som gir ekstra fart.
- Mykere lyd når man kommer fram til et sted. «Schmukk» når et eple lander i trillebåra.

## Historien

- Spillet heter **Julenissen på Maihaugen**.
- Natt til 1. desember krasjer julenissens slede på Maihaugen, og 24 deler spres over hele parken.
- Man spiller som **Nissen Nils**, som hjelper julenissen. Julenissen står i sledeverkstedet i Nissens verksted. Han gir oppdrag og hint, og blir glad hver gang man kommer med en del.
- Når alle 24 delene er på plass: sleden letter og flyr over Maihaugen, julenissen takker, og man får et diplom. Etterpå kan man spille videre.
- Musikk: rolig julemusikk med bjeller, laget i nettleseren slik musikken er i dag. Den kan slås av som før.

## Oppstart og tider

Alle tider er norsk tid (Europe/Oslo).

- **Før 1. desember kl. 07.00:** startskjermen viser «Julenissen på Maihaugen» med sleden i bakgrunnen og en nedtelling til kl. 07.00 1. desember. Man kan ikke starte.
- **1. desember fra kl. 07.00:** man velger bokstav, ser introduksjonen og blir kjent med spillet. Til slutt sier julenissen: «Kom tilbake i kveld kl. 18, så leter vi etter den første slededelen!» Man kan gå rundt og spille før kl. 18, men ingen del kan finnes eller leveres før luka er åpnet.
- **Hver dag kl. 18.00 fra 1. til 24. desember** åpnes en ny luke i julekalenderen. «Rute» betyr luke.
- **Unntak:** luke 3 åpnes 3. desember kl. 06.00. Unntakene står i LUKE_HOUR i jul.js.
- Tida hentes fra serveren, slik at det ikke går an å jukse ved å stille klokka på iPaden. Spillet kan bruke klokka på enheten hvis serveren ikke svarer, men lagrer aldri en dato lenger fram enn serveren har sagt.
- Testbryter for utviklere: ?dato=2026-12-05T18:30 i adressen setter tida, slik at alt kan testes før 1. desember. Den skal ikke vises noe sted i spillet.

## Introduksjonen (omtrent 20 sekunder)

En animert fortelling på canvas, ikke en videofil. Stor og kort tekst som kommer fram litt etter litt, slik at Ludvig kan lese den selv. En høyttalerknapp leser den opp. Etter første gang kan den hoppes over. Den kan ses igjen i sledeverkstedet.

1. Mørk natt over Maihaugen, snø som faller og lys i vinduene. «Det er natt til 1. desember …»
2. Et lys kommer fram på himmelen, og bjeller høres. «Julenissen er ute på prøvetur med sleden sin.»
3. Sleden suser over hustakene med reinsdyrene foran. Den slingrer og hikster. «Men plutselig … KNAKK!»
4. Sleden stuper mot bakken. Skjermen rister. «KRASJ!» Snøen spruter, og delene fyker til alle kanter.
5. Delene flyr ut over kartet og lander på ulike steder med små glimt. «24 deler er spredt over hele Maihaugen!»
6. Julenissen kryper ut av snøfonnen, rister av seg snøen og ser lei seg ut. «Uten sleden blir det ingen jul …»
7. Nissen Nils kommer løpende inn. «Nissen Nils, kan du hjelpe meg å finne alle delene før julaften?»
8. Tittelen kommer fram med gnister: «JULENISSEN PÅ MAIHAUGEN». Knapp: «JA, JEG HJELPER!»

Lyd: rolige bjeller i starten, en dramatisk tone når sleden slingrer, et smell ved krasjet og glad musikk når Nils kommer.

## Julekalenderen og overgangen hver dag

Etter at man har valgt bokstav, vises kalenderen før kartet hvis det er en ny luke man ikke har sett:

1. En stor julekalender henger på veggen i Nissens verksted, med 24 luker i et rutenett. Snøen faller utenfor vinduet, og man hører bjeller.
2. Luker som er åpnet før, viser delen man fant bak dem. Luker man har gått glipp av, glitrer litt, så man ser at de kan tas igjen.
3. Dagens luke lyser og pulserer. Man trykker på den, og den svinger opp som en dør med gnister og en liten fanfare.
4. Bak luka står julenissen og forteller dagens oppdrag og dagens hint, for eksempel «Noe glitrer ved Breisjøen i kveld …».
5. Kalenderen zoomer ut, og man står på kartet foran verkstedet.

- Før kl. 18 vises kalenderen kort med dagens luke låst og teksten «Luka åpnes kl. 18.00». Så går man rett til kartet.
- Har man allerede sett dagens luke, hoppes kalenderen over. Den kan alltid åpnes i sledeverkstedet.

## Felles verden, egen fremgang og lagring

- Alle spillerne er i den samme verdenen. De ser hverandre på kartet og kan spille sammen: regnekamp, bilrace og gjemsel.
- Fremgangen er separat for hver av de fem spillerne (L, K, Ø, M, V), med én lagring hver: penger, deler, ventende deler, medaljer, egen topp 5 per spill, energi, hint, sett luke, sett intro, funne gjemte deler og hvor man står på kartet.
- Bygg står i den felles verdenen. Alle ser dem, merket med byggerens bokstav. Man betaler med egne penger og kan bare rive det man har bygget selv.
- **Ny start 1. desember:** alle fem spillerne starter helt på nytt. Penger, stjerner og bygg fra før slettes. De felles topplistene nullstilles. Byggene i Ludvigs bygd forsvinner når den blir Barnas gård. Gjør nullstillingen med et versjonsnummer i lagringen, slik at gamle lagringer automatisk blir til nye.
- **Nytt spill:** knapp i en innstillingsmeny (tannhjul på startskjermen eller i verkstedet). Krever to trykk, viser introduksjonen på nytt, og sletter bare den spillerens fremgang, ikke byggene.
- Lagringen skjer som i dag (Upstash Redis via /api), med sikkerhetskopi i nettleseren.

## Kartet i 3 x 3

| | Venstre | Midten | Høyre |
|---|---|---|---|
| Øverst | Nybygda: fri bygging | Barnas gård | Julemarkedet |
| Midten | Byen | **Nissens verksted** | Setrene og Breisjøen |
| Nederst | Bygda sør | OL-parken | Bygda nord |

- Nye kart: Nissens verksted, Barnas gård (erstatter Ludvigs bygd), Julemarkedet og OL-parken.
- Man starter i Nissens verksted. Byen og Setrene ligger på hver sin side av verkstedet. Breisjøen henger fortsatt sammen mellom Setrene og Bygda nord.
- Stiene må møtes på kantene mellom alle naboer. Oppdater minikartet, storkartet og veifinningen mellom kart.
- Nye kart tegnes som SVG i samme stil som de andre, med ujevne former, stein, gress og trær. Bilder lages med verktoy/lag-kartbilder.sh.
- Billettluka og Besøkssenteret blir i Byen. OL-museet med bilracet blir i Byen.
- Alle ni kartene er åpne fra 15. desember.

### Nissens verksted

- **Sledeverkstedet:** sleden står midt i rommet og viser hvilke deler som er på plass. Julenissen står ved den. Her kjøper man deler, får hint, ser julekalenderen og introduksjonen igjen, og leverer ventende deler.
- **Energisenteret:** et hus med lyn på taket og en energimåler på veggen. Fire dører: Regnestua, Mønsterrommet, Vekta og Regnekampen.

## Styring

- Styrespaken (rundingen) fjernes på alle enheter.
- Trykk eller dobbelttrykk: Nils går dit selv og finner veien (startRoute finnes).
- Hold fingeren nede: Nils går mot fingeren så lenge man holder, og følger når fingeren flyttes.
- Piltaster og WASD virker fortsatt på PC.
- Ingen synlige ringer eller markører når Nils går av seg selv (walkMark er allerede usynlig).

## Energi

- Baren rommer 100, og hvert spill koster 20, altså 5 spill på full bar. Spillene i energisenteret er gratis.
- Under 40, når det bare er igjen til 2 spill: advarsel «Energien er snart tom! Dra til Nissens verksted.»
- Energiknappen er alltid synlig. Trykker man på den, går Nils av seg selv til energisenteret.
- Energi fås bare i energisenteret. Hvert riktige svar gir 20 energi, altså én regneoppgave per spill. Feil svar gir et nytt forsøk på samme oppgave, deretter en ny oppgave.
  1. **Regnestua:** pluss og minus (games/energi.js, skal gi 20 per riktige svar).
  2. **Mønsterrommet:** «hva kommer etter?» med farger, former og tall i rekke. Starter med ABAB og går til tallrekker som 2, 4, 6. Velg blant 3 til 4 svar.
  3. **Vekta:** en vektskål med lodd på den ene siden. Legg lodd på den andre siden til den står i vater. Starter med små tall og blir vanskeligere.
  4. **Regnekampen:** flyttes fra Skolestua. Gir 20 energi per riktige svar, også når man spiller mot søsken.
- Nivået tilpasser seg spilleren, slik mathResult gjør i dag. Mønster og vekt får hvert sitt nivå.

## Penger og bygging

- Parkkassa fjernes. Alle penger er spillerens egne, også fra billettluka. Målbaren 0/500 fjernes.
- Penger brukes til slededeler i sledeverkstedet, hint og bygging.
- Nybygda: fri bygging med det som finnes i dag, uten kiosk og utedo.
- Barnas gård: dyr (gris, sau, høne, struts), gjerder og høystakk.
- Julemarkedet: boder, juletre, lysslynger og snømann.
- Priser fra 10 til 60 kroner (forslag: vei og blomster 10, gjerde 15, dyr og juletre 30, bod og hus 60).

## De 24 slededelene

- **24 deler totalt.** Sleden i verkstedet fylles ut del for del, og hver del har navn og tegning.
- **Kalendergrensen:** man kan aldri ha flere deler enn antall luker som er åpnet. 1. desember kl. 18 maks 1, 2. desember kl. 18 maks 2, og så videre. Den som ikke rekker en dag, kan ta igjen dagen etter. Sleden blir ferdig tidligst julaften kl. 18. Fra 25. desember gjelder ingen grense.
- Når grensen er nådd, registreres medaljer og funn som vanlig, men delen **venter** hos julenissen og leveres automatisk så snart en ny luke åpnes. Julenissen sier for eksempel «Den tar vi i morgen!».
- **Fordeling:** 7 kjøpes, 7 er gjemt på kartet, og 10 vinnes med gull.
- **Kjøpes i sledeverkstedet** (forslag til priser, de øker): 30, 45, 60, 80, 100, 125 og 150 kroner.
- **Gjemt på kartet** (forslag til steder, én per kart unntatt Nybygda og verkstedet): fontenen på Torget (Byen), ved Valbjørsetra (Setrene), bak Garmo stavkirke (Bygda sør), under brygga på Fiskevollen (Bygda nord), i strutsegården (Barnas gård), under det store juletreet (Julemarkedet) og ved toppen av hoppbakken (OL-parken). Delene glitrer svakt og plukkes opp når Nils går bort til dem. De tre i kart som ikke er bygget ennå, kan først finnes når kartet er ferdig.
- **Vinnes med gull** (forslag, spill som finnes nå, så det går an fra første dag): fiske, hogg ved, eplejakten, hest og kjerre, sorter brevene, finn lekene, mat endene, ro og fisk, pinnsvinet og eplene og bilracet. Nye spill gir medaljer og penger. Bytt gjerne inn nye spill når de er ferdige.
- **Hint:** julenissen gir ett gratis hint om dagen om hvor en gjemt del er, eller hvilket spill som gir en del man mangler. Flere hint koster 10 kroner.
- **Forslag til navn på delene:** venstre mei, høyre mei, setet, ryggstøet, fotbrettet, skjæra, styrestanga, tømmene, seletøyet, bjelleklangen, lykta, gavesekken, teppet, puta, rød maling, gullmaling, stjernestøv, kompasset, reinsdyrbjella, kartet, hornet, flagget, julestjerna og nøkkelen til sleden.

## Medaljer og rekorder

- **Stjernene erstattes av medaljer.** Skiltene på kartet viser medaljen man har i spillet.
- **Telleren oppe til høyre** viser bare delene: «🛷 DELER 3/24». «BESØKT 19/21», stjernene og målbaren for parkkassa fjernes. Når man får en ny del, spretter og blinker telleren. Venter en del hos julenissen, vises en liten pakke ved siden av telleren.
- Hvert spill har en **topp 5** for hver spiller. Fra start er den fylt med rekorder satt av datamaskinen, med morsomme navn: Rudolf Rødnese, Pepperkake-Per, Trollet Tobias, Snømannen Sven og Bestemor Rakett (bland gjerne inn flere, som Grøtnissen Gunnar og Isbjørnen Isak).
- Plass 1 gir **gull**, plass 2 **sølv** og plass 3 **bronse**. Første gang i hvert spill: bronse 10 kroner, sølv 20 og gull 30. Gull i et av de 10 delespillene gir også slededelen.
- Rekordene stilles slik at bronse klares på første eller andre forsøk, sølv etter litt øving, og gull først når man er virkelig god. Test hvert spill og juster etter at Ludvig har prøvd.
- Bilracet er med. Gull er å slå datamaskinens rekordtid.
- Den felles familietopplisten (topp 10) kan beholdes ved siden av, men medaljer regnes ut fra spillerens egen topp 5.
- Etter hvert spill vises spillerens topp 5 med den nye plasseringen markert, og medaljen hvis man fikk en.

### Poeng i hvert spill

| Spill | Poeng |
|---|---|
| Fiske | kroner for fisken |
| Hogg ved | antall kubber delt på tid |
| Eplejakten | epler minus tid (start oppe til venstre, mål nede til høyre) |
| Hest og kjerre | tid fram til mål, minus treff på hindringer |
| Billettluka | riktige billetter på første forsøk, på tid |
| Sorter brevene | brev og pakker sortert på 45 sekunder |
| Lag en stol | hvor lik stolen ble bestillingen (ny versjon) |
| Finn lekene | leker funnet på 60 sekunder |
| Bygg en hytte | tid på byggetegningen (ny versjon) |
| Mat endene | ender som ble mette uten bom |
| Ro og fisk | kroner for fisken før man ror i land |
| Fang hønene | tid til alle er inne (ny versjon) |
| Pinnsvinet og eplene | epler fanget |
| Bilrace | tid på tre runder |

## Endringer i spillene (tilbakemelding fra Ludvig)

- **Lag en stol (Håndverkskvartalet):** en kunde bestiller en bestemt stol på en tegning, for eksempel «blå stol med 3 spiler». Tre steg:
  1. Sag på merket: en strek på planken, og man må stoppe saga nøyaktig der. Bom gir for kort eller for langt bein, og stolen vakler.
  2. Spikre: hammeren svinger, og man trykker når den treffer spikerhodet. Bom gir bøyd spiker.
  3. Mal etter mønster: mal innenfor strekene, og søl trekker fra.
- **Finn lekene (Dronning Sonjas barndomshjem):** 60 sekunder. En ny leke dukker opp på et nytt gjemmested så fort man finner en.
- **Pinnsvinet og eplene:** trillebåra har alltid en teller, for eksempel 3/5. Når den er full, renner en haug med epler over, et rødt FULL-skilt kommer opp, og trillebåra rister litt. Pilen og teksten øverst blir værende.
- **Bygg en hytte:** byggetegning. Hytta vises som en skygge, og man drar riktige deler på plass: stokker i ulike lengder, vinduer, dør, takplater og pipe. Delene smekker på plass når de er nær riktig sted. Hyttene blir større og vanskeligere.
- **Fang hønene:** man styrer Nils med fingeren, og hønene løper vekk fra ham. Man må gjete dem inn døra til hønsehuset ved å komme fra riktig side. Hanen er raskest. På høyere nivå kommer en rev snikende, som må jages bort før den tar en høne.
- **Eplejakten (frukthagen):** start oppe til venstre og mål nede til høyre. Målet er alltid åpent, og runden er ferdig når man går i mål. Hvert eple gir poeng, og tida trekker fra. Biene og honningen er som før.

## Nye spill

- **OL-parken:** skihopp (trykk for fart i unnarennet, trykk igjen på hoppkanten, hold balansen i lufta, lengden gir poeng) og bobbane (svingete isbane sett bakfra, len deg i svingene ved å dra fingeren, for lite gir tap av fart mot veggen).
- **Barnas gård:** mat strutsene (strutsene stikker hodet opp av hull, gi mat til riktig struts før den dukker ned, ellers stjeler de maten) og skogsbil på skogsløypa (bygg på motoren til hest og kjerre, men raskere, med humper, hopp og kjegler).
- **Julemarkedet:** pepperkakebaking (stikk ut figurer og pynt med glasur før tida går ut) og gavepakking (gi riktig gave til riktig ønskeliste i en kø som går raskere og raskere).

## Vinter

- Hele Maihaugen blir vinter: snø på tak og bakke, snø i trærne, frosne kanter på vannet og julelys i vinduene.
- Gjøres med et snølag over kartbildene, og i minispillene der det passer, ikke ved å tegne alt på nytt. Fiske, roing og endene beholder åpent vann.
- Snø som faller sakte over kartet (kan slås av i lett modus).

## Hjelp til å se hvor det er spill

- Gule skilt betyr spill. Andre steder har vanlige navneskilt.
- Hus uten spill er bare hus, og det kommer ikke opp noe kort.
- Et utropstegn spretter over spill man ikke har prøvd ennå.
- Skiltet viser medaljen man har.
- Det kommer gnister rundt huset når Nils er i nærheten.

## Annet som er bestemt

- Kofta til Nils er alltid rød. Spillerne skilles på bokstaven over hodet.
- Gjemsel, toppliste og storkart beholdes.
- Skogsbil og hest og kjerre kan dele motor. Struts og ender skal være ulike spill.

## Ikke avklart

- Endelige priser på deler, hint og bygg. Forslagene over brukes til de er testet.
- Hvilke spill som gir deler og hvor delene er gjemt, kan justeres når de nye spillene er ferdige.
- Rekordene til datamaskinen i hvert spill må settes etter testing.

## Rekkefølge

Mål: trinn 1 til 4 skal være ferdig og spillbart 1. desember kl. 07.00, og den første delen skal kunne finnes fra kl. 18.00 samme dag. Resten kommer utover i desember, slik at det skjer noe nytt underveis.

1. **Grunnmuren.** Fingerstyring uten styrespak. Egne penger uten parkkasse. Energiadvarsel under 40, og energiknappen som går til verkstedet (inntil verkstedet finnes: åpne regnestua som i dag). Hus uten spill gir ikke kort. Rød kofte. Telleren oppe til høyre viser deler.
   Ferdig når: man kan styre med fingeren på iPad og mobil, ingen styrespak vises, penger og energi oppfører seg som beskrevet.
2. **Historien og tidene.** Navnet «Julenissen på Maihaugen». Startskjerm med nedtelling til 1. desember kl. 07. Introduksjonen på 20 sekunder. Beskjeden om å komme tilbake kl. 18. Julekalenderen med luke kl. 18. Servertid og testbryter. Julemusikk. Ny lagring med versjon, ny start for alle fem og Nytt spill i innstillinger.
   Ferdig når: testbryteren viser riktig oppførsel 30. november kl. 23, 1. desember kl. 08, 1. desember kl. 18.30 og 3. desember kl. 19 med to luker å ta igjen.
3. **Kartet i 3 x 3 og Nissens verksted.** Flytt kartene, lag Nissens verksted (sledeverksted og energisenter), og snødekte plassholdere for kartene som ikke er ferdige. Energisenteret med Regnestua, Mønsterrommet, Vekta og Regnekampen, der hvert riktige svar gir 20 energi. Energiknappen går nå til senteret. Sledeverkstedet med sleden, kjøp av deler og hint. Felles bygg med egne penger.
   Ferdig når: man kan gå mellom alle 9 rutene, veifinningen virker, og energi og kjøp virker.
4. **Deler og medaljer.** Medaljer i stedet for stjerner, topp 5 med datamaskinens rekorder, poeng i alle spill, deler for gull, de gjemte delene, julekalendergrensen og ventende deler. De små endringene: finn lekene på tid, full trillebår og eplejakten med start og mål.
   Ferdig når: en testspiller kan få en del 1. desember kl. 18, en ny del venter når grensen er nådd, og den leveres når neste luke åpnes.
5. **De store endringene.** Ny stol, ny hytte og nye høner.
6. **Vinter på Maihaugen.**
7. **OL-parken** med skihopp og bob, og den gjemte delen der.
8. **Barnas gård** med struts, skogsbil, ting å bygge og den gjemte delen der.
9. **Julemarkedet** med pepperkakebaking, gavepakking, ting å bygge og den gjemte delen der.
10. **Avslutningen** med sleden som flyr og diplomet.
11. **Justering** av rekorder og priser etter at Ludvig har spilt.

Trinn 7, 8 og 9 må være ferdige før de gjemte delene der trengs. Med 24 deler og 7 kjøpte, 4 gjemte i eksisterende kart og 10 gull er det likevel nok deler til å holde følge med kalenderen uten de nye kartene.

## Bygget 15. desember 2026: verkstedet, de tre siste kartene og avslutningen

- **Sledeverkstedet** (games/verksted.js): deler man har funnet, ligger på en benk og dras til stedet som lyser på sleden. Så festes de med hammer, skrunøkkel, pensel, sløyfer, gaver eller stjernestøv. Delene på sleden er leker når man trykker på dem (hornet tuter, lykta slukker lyset, Nils setter seg i sleden). G.deler er deler man eier, G.plass er deler som sitter på. Telleren øverst til høyre viser 🔨 når det ligger deler på benken, og fører Nils til verkstedet.
- **Prøveturen** (games/flytur.js): gratis, 5 kr for den første turen hver dag. Sleden flyr høyere for hver del. Gaver faller ned i pipene av seg selv når man flyr lavt.
- **Avslutningen**: når alle 24 delene sitter på, kommer knappen FLY!. Etter turen feirer hele Maihaugen, og man får 100 kr og et diplom (G.ferdig). Diplomet kan ses igjen i verkstedet.
- **Kartene** Barnas gård (Mat strutsene), Julemarkedet (Gavepakking) og OL-parken (Skihopp og skøytebane) er åpne. De tre siste gjemte delene kan finnes der, så sleden kan bli ferdig julaften.
- **Dyr og fotspor på kartet** (liv.js, også i sommer, som små elementer i #world, aldri et lerret over hele skjermen): trykk på et dyr, så blir det en venn og følger etter. 3 kr første gang og 25 kr ekstra når alle er venner.
- **Flyt** (begge spill): tegningen tilpasser oppløsningen hvis det går tregt, tidsstegene i minispillene jevnes ut, kartet bak tegnes ikke mens et spill er åpent, og store bilder fra forrige spill ryddes bort.
- **Lagring**: sommer bruker nå nøkkelen som-p- i nettleseren. Før delte de to spillene mh-p- og kunne skrive over hverandre.
- Rekorder å justere etter at Ludvig har prøvd: hopp 112/98/80/60/40 meter, gavepakking 13/10/7/4/2, strutser 30/22/14/8/3.

## Rettet 16. desember 2026: hakking når man går (begge spill)

- Årsak: dyr og fotspor lå på et lerret over hele skjermen som ble tegnet på nytt for hvert bilde (innført 15. desember). På en bremset testmaskin halverte det antall bilder i sekundet.
- Nå er de små elementer i #world. Snøen på kartet er to flislagte bilder som glir med CSS. Termometeret og føttene skriver bare når noe er forandret.
- Kameraet er tilbake slik det var, låst til figuren. Regel: aldri et lerret over hele skjermen på kartet, og ikke skriv tekst eller mål i hvert bilde.
