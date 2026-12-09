# Byggeplan for ludvigr

Planlagt 9. desember 2026. Startet samme kveld. Bygges i denne rekkefølgen, og bare når Ludvigs pappa sier «bygg».

## 1. Login varer 1 uke (ferdig)

- I dag: login (middleware.js, api/login.js, login/) varer til midnatt norsk tid.
- Endring: kaka lr_inn varer i 7 dager fra innlogging i stedet for til midnatt.
- Logg ut på forsiden virker som før. Koden (LUDVIGR_KODE i Vercel), 5 feil = 15 min stengt, er uendret.

## 2. Spill uten nett (ferdig)

- sw.js henter i dag alltid fra nettet og lagrer ingenting. Uten nett virker ingen spill.
- Nett først: med nett hentes alt fra nettet som i dag, så oppdateringer kommer med en gang. En kopi lagres på iPaden.
- Uten nett brukes lagret kopi.
- Ved innlogging lastes alle spillene ned i bakgrunnen, så de virker uten nett selv om de aldri er åpnet.
- Login uten nett: iPaden husker når innloggingen går ut (1 uke). Er den gyldig, åpnes lagrede spill uten kode. Er den utløpt og nettet mangler: loginsiden sier «Du trenger nett for å logge inn».
- Oppdatering som kommer midt i et spill, tas i bruk neste gang siden åpnes.
- Maihaugenspillet uten nett: andre spillere, parkkasse, toppliste og felles bygging står stille. Lommebok, stjerner og målere lagres lokalt.
- Må sjekkes før bygging: at lokal fremgang sendes opp når nettet kommer tilbake, og ikke blir skrevet over av serveren. Fikses hvis det skrives over.

## 3. Blokkverden for eldre iPad (ferdig)

Funn i blokkverden/index.html:
1. Skygger: sola følger figuren, så hele verden tegnes to ganger i hvert bilde. Skyggekart 2048 × 2048 med myke kanter. Største kostnad.
2. Kantutjevning og 1,5 × oppløsning i verden.
3. Hele verden tegnes alltid (frustumCulled = false), og alle seks sider av hver synlige blokk tegnes, også de som ligger inntil andre blokker.
4. rebuild() går gjennom hele verden (ca. 75 000 ruter) ved hver hugging og plassering, og det gir hakk.
5. Kamera og fysikk lager nye objekter i hvert bilde (Vector3, clone), så nettleseren må rydde minnet, og det gir små pauser.
6. Forhåndsvisningen på fargeleggingssiden er en egen 3D-tegner med kantutjevning, så det går to tegnere samtidig.
7. Figuren har 36 deler med egne teksturer, og hver tegnes for seg på skjermen og i skyggen.

Tiltak:
1. Automatisk kvalitetsnivå: målt bildefrekvens de første sekundene. Lavt nivå: ingen kantutjevning, oppløsning 1, enkle skygger som oppdateres bare når figuren har flyttet seg et stykke eller en blokk er endret, kortere synsvidde i tåka. Nye iPader beholder fint nivå.
2. Verden deles i biter (chunks). Bare synlige biter tegnes, og skjulte sider tegnes ikke.
3. Bare biten som er endret, bygges på nytt.
4. Kamera og fysikk gjenbruker objekter.
5. Figur og bil slås sammen til færre deler.
6. Forhåndsvisningen bruker oppløsning 1 og står stille når den ikke vises.
7. Funksjon: verden og sekken lagres på iPaden (i dag lagres bare tegningen av figuren). Når steg 4 bygges, flyttes verden til databasen og sekken til hver spiller.

Test: mål ytelsen her med en nettleser som er bremset ned, før og etter.

## 4. Blokkverden: spillervalg og felles verden (ferdig)

Bygges etter steg 3, fordi flere figurer gir mer å tegne.

- Spillervalg når Blokkverden åpnes: L, K, Ø, M, V og G (alle, samme som Maihaugenspillet).
- Hver spiller har egen tegning av figuren og egen sekk med blokker. Lagres i Upstash Redis (samme database som Maihaugenspillet, egne nøkler som begynner på «bv:»). Uten nett lagres det på iPaden.
- Én felles verden for alle. Det som bygges, blir stående.
- Spillere som er inne samtidig, er i samme verden og ser hverandres tegnede figurer. Posisjon sendes og hentes et par ganger i sekundet, og de andre glir mykt mellom punktene.
- Hugging og bygging vises hos de andre etter et halvt til ett sekund. Ingen egen spilltjener (Vercel har ikke det).
- Leke sammen: bygge og hugge i samme verden, sitte på i bilen og gi blokker til hverandre.
- Alle kan rive alt, også det andre har bygget.

## 5. Blokkverden: nye funksjoner

Bygges etter steg 3 og 4. Forslag i anbefalt rekkefølge; pappa velger hvilke som bygges. Det som endrer verden (dyr, TNT, kister), må virke i den felles verdenen fra steg 4.

1. Dyr: sauer, griser og høner vandrer rundt og lager lyd. De følger etter deg hvis du har gress i hånda.
2. Dag og natt: sola går ned, det blir stjernehimmel, og fakler og lykter man setter ut lyser. Må bruke enkel belysning så eldre iPad tåler det.
3. Nye blokker:
   - Fakkel som lyser om natta.
   - Dør som kan åpnes og lukkes.
   - TNT som smeller og lager et krater (blokkene havner i sekken).
   - Trampoline som spretter deg høyt.
   - Vann man kan helle ut.
4. Mer med bilen: rampe å hoppe med, bensinstasjon, og en båt på vannet rundt øya.
5. Skattejakt: kister gjemt rundt i verden, med en pil eller et lite kart som viser hvor nærme du er.
6. Enkel snekring: tømmer blir planker, og sand blir glass i en ovn. Gir en grunn til å samle ting.
7. Kameraknapp: tar bilde av byggverket og lagrer det på iPaden.

## Åpne spørsmål

- Hvilken iPad og iOS-versjon har Ludvig? (Påvirker nivå 3, og om three.js-versjonen virker.)
