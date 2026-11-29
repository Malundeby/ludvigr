# Maihaugenspillet: plan for de fem første spillene

Status: bygget 28. november 2026 (første versjon av alle punktene).
Sist oppdatert: 28. november 2026.

## Felles regler

- Spilleren er Ludvig (6 år). Han kan pluss og minus, også med tall over 100.
- Penger: **Maihaugen kroner** med egen tegning. Valører 1, 5, 10, 20 og en 50-lapp.
- Lommeboka vises hele tiden på siden av skjermen.
- Penger tjenes i Fiske, Hogg ved, Labyrint (epler), Hest og kjerre og ved å løse oppgaver i kiosken. Penger brukes i kiosker og på toalettet.
- Prisene er faste. Pengemengden endres med oppgaver løst og ting kjøpt.
- Man går aldri under null kroner. Toalettet er gratis hvis man er blakk.
- Hvert spill gir 1 til 3 stjerner. Man får bare mynter for nye stjerner når man spiller samme spill igjen (bortsett fra salg av fisk, ved, epler og turer, som alltid gir penger).
- Målere: **sult** og **blære** (og tørst). Mat fyller sult. Drikke fyller tørst og blære. Full blære: man må finne et utedo innen en viss tid. Tom sult: gutten går litt saktere. Aldri noe farlig.
- Matte tilpasser seg: priser starter på 5 til 30 kr. Oppgavene blir vanskeligere ved riktige svar og lettere etter flere feil på rad.
- Korte tekster med store bokstaver og høyttalerknapp for opplesning, som resten av spillet.
- Når alle 20 stedene har minst én stjerne: diplom eller pokal fra Maihaugen.

## Spillere og lagring

- Fem spillere: **L, K, Ø, M, V**. Man velger bokstav før START.
- Hver spiller har egen lommebok, stjerner, sult, blære og posisjon på kartet.
- Lagring: **Upstash Redis via Vercel** (prosjektet ludvigr). Små API-funksjoner for «hent» og «lagre».
- Lagrer et par sekunder etter hver endring og når man går ut. Henter siste tilstand når man velger bokstav, slik at fremgangen følger med på tvers av enheter.
- Spiller samme bokstav på to enheter samtidig, vinner siste lagring. Vurder melding «L spiller allerede på en annen enhet».
- Kun bokstaven lagres, ingen navn.
- Upstash-koblingen gjøres i Vercel (kan gjøres i Chrome når vi bygger).

## Se hverandre på kartet

- Flere kan spille samtidig med hver sin bokstav på hver sin enhet.
- Hver enhet sender guttens posisjon og kart omtrent hvert sekund til Upstash, og henter de andres.
- De andre spillerne vises som figurer i egen genserfarge med bokstaven over hodet. Bevegelsen glattes ut mellom oppdateringene.
- På minikartet vises de andre som små prikker med bokstav.
- Spillere som ikke har sendt noe på 15 sekunder, forsvinner fra kartet.
- Ingen samspill i minispillene i første omgang. Kan utvides senere (for eksempel vinke, eller sitte på kjerra til hverandre).

## Plassering på kartene

| Spill | Sted | Kart |
|---|---|---|
| Fiske | Fiskevollen (16) | Bygda nord |
| Hogg ved | Åseng (8) | Setrene |
| Labyrint | Prestegarden, eplehagen (14) | Bygda sør |
| Hest og kjerre | Bjørnstad (19), tur rundt gården | Bygda nord |
| Kiosk | Torget (2) | Byen |
| Kiosk | Sletmoen handel (15) | Bygda sør |
| Kiosk | Dansarvollen (7) | Setrene |
| Utedo med hjerte i døra | ett på hvert kart, telles ikke blant de 20 | alle |

Kioskene har litt ulikt utvalg.

## Spill 1: Fiske

Tre trinn, alle med timing:
1. **Kast:** en kraftmåler svinger fram og tilbake. Trykk på riktig styrke. Fiskeskygger synes i vannet, og man må treffe nær dem. Store fisk står lenger ute.
2. **Napp:** duppen rykker litt flere ganger (fisken smaker). Når den går helt under, har man under ett sekund på å trykke. For tidlig: fisken svømmer bort.
3. **Sveiv inn:** hold knappen for å sveive. Når fisken kjemper, blir snøret rødt, og man må slippe, ellers ryker det. Store fisk kjemper oftere.

Fisk: liten abbor, større ørret, sjelden gullfisk. En runde er fem kast. Fisken selges i fiskebua for mynter.

## Spill 2: Handling (kiosker og toalett)

- Faste priser på skilt, for eksempel bolle 5 kr, saft 8 kr, is 12 kr.
- Tre nivåer i matte:
  1. Betal riktig beløp ved å trykke på mynter i lommeboka (telle).
  2. Kjøp to ting og si hva det koster til sammen (pluss).
  3. Betal med for stor mynt og si hvor mye du får tilbake (minus).
- **Jobb i kiosken:** stå bak disken, kunder handler, få mynter for hvert riktig svar.
- **Toalett:** drikke fyller blæremåleren. Full blære: finn et utedo innen en viss tid. Utedoet kan koste for eksempel 5 kr (gratis hvis blakk).

## Spill 3: Hogg ved

- Kubben står på hoggestabben. En markør beveger seg over den. Trykk når markøren er midt på, så deler kubben seg.
- Bom: øksa setter seg fast, trykk raskt flere ganger for å få den løs.
- Bitene stables. Ti biter blir én sekk.
- Kunder vil kjøpe et antall sekker, for eksempel «3 sekker à 5 kr». Man selger bare når man regner riktig.

## Spill 4: Labyrint

Egen labyrint (ikke kopi av Flåklypa-spillet), i samme ånd som Pac-Man.
- Gå gjennom gangene og plukk epler. Biene følger etter.
- En honningkrukke får biene til å sovne en kort stund.
- Tre liv. Stukket: mist ett liv.
- Tre baner:
  1. Frukthagen: hekker, enkle ganger, to bier.
  2. Gården: gjerder og høystakker, tre bier.
  3. Skogen: trær og stier, fire raskere bier.
- Gutten går i rutenett og svinger med sveip eller styrespak (husker svingen til neste kryss).
- Eplene selges for mynter.

## Spill 5: Hest og kjerre (sommer)

- Kjør hest og kjerre langs en løype med svinger, bakker og grøfter/steiner.
- Gjestene betaler når de går på, for eksempel 10 kr hver.
- Hver gjest har et ansikt: glad, grønn i fjeset, kaster opp (morsomt tegnet, ikke ekkelt).
- Kvalme kommer av krappe svinger i høy fart, å treffe hindringer og humper.
- Gjester som kastet opp, vil ha pengene tilbake etter turen. Man regner ut hva man sitter igjen med.
- Lengre turer gir mer betalt, men større risiko.

## Rekkefølge når vi bygger

1. Spillervalg (L, K, Ø, M, V) og lagring i Upstash Redis.
2. Se hverandre på kartet.
3. Lommebok, sult og blære, utedo på hvert kart.
4. Kiosk med matteoppgaver.
5. Fiske.
6. Hogg ved.
7. Labyrint.
8. Hest og kjerre.

---

# Neste del: byggeområde og billettluke

Status: første versjon bygget 28. november 2026.

## Byggeområdet

- Kartet utvides til tre ruter i høyden: to nye ruter over Byen og Setrene (rad over dagens kart). Rutenettet blir 2 × 3.
- De nye rutene har bare gress, noen trær og skogkant. Ingen hus og ingen vei fra start.
- **Felles for alle spillere.** Alle fem bygger på samme område og ser hverandres hus. Lagres i Upstash (egen nøkkel, for eksempel `mh:bygg`).
- Hammerknapp som åpner byggemenyen, bare på de to nye rutene.
- Alt legges i et rutenett, lett å treffe på iPad.
- **Vei:** man drar fingeren for å tegne vei. Svinger, T-kryss og kryss legger seg automatisk.
- **Koster Maihaugen kroner:** cirka 2 kr per veibrikke, 20 til 60 kr per hus. Pengene trekkes fra den som bygger.
- **Menyen:** byhus, tømmerhus med torvtak, stabbur, låve, kiosk, utedo, trær, gjerder og blomster.
- **Flytte og rive:** man kan flytte og rive. Ved riving får man halvparten av prisen tilbake.
- **Husene gjør noe:**
  - En kiosk man bygger, fungerer som de andre kioskene.
  - Et utedo man bygger, fungerer som de andre utedoene.
  - Flere hus i byggeområdet gir flere besøkende i billettluka.
- Hus blokkerer gutten (kollisjon). Vei er bare bakke.

## To slags penger

- **Lommebok (private penger):** hver spiller har sin egen. Tjenes i minispillene og ved å jobbe i kiosken. Brukes til mat, drikke og utedo.
- **Parkkassa (parkens penger):** felles for alle spillere, som byggeområdet. Billettsalg går hit. Bygging betales herfra, og ved riving går halvparten tilbake hit.
- Vises som to tydelig forskjellige beløp (lommebok med gul mynt, parkkasse med eget symbol).
- Man kan **ikke** flytte penger mellom lommebok og parkkasse, verken den ene eller andre veien.
- Parkkassa starter med **100 kr**.
- Parkkassa vises **hele tiden**, under lommeboka med eget symbol.

## Billettluka

- Står ved Besøkssenteret der man starter (Byen).
- En kø av besøkende. Hver sier hva de vil ha, for eksempel «2 voksne og 1 barn».
- Man regner ut prisen, tar imot pengene og gir vekslepenger (samme matte-nivåer som kiosken).
- Priser: **voksen 20 kr, barn 10 kr, honnør 15 kr**. Barn under 3 år er gratis (lurespørsmål innimellom).
- **Hele billettprisen går til parkkassa** (ikke til lommeboka).
- **Tidspress:** utålmodige besøkende går hvis køen blir lang eller man bruker for lang tid.
- **Besøkende vises på kartet:** noen av dem man slipper inn, går rundt på Maihaugen etterpå.
- Flere hus i byggeområdet gir flere besøkende i køen.

## Rekkefølge når vi bygger

1. To nye kartruter øverst og flytting mellom dem.
2. Byggemeny med vei (dra for å tegne) og hus i rutenett, felles lagring.
3. Flytte, rive og halv pris tilbake.
4. Billettluka med kø, priser og tidspress.
5. Besøkende som går rundt på kartet.
6. Kiosk og utedo man bygger, virker som de andre. Flere hus gir flere besøkende.

## Forbedring: tydeligere kioskbetaling (bygget 28. november 2026)

Mål: man skal kunne handle uten å MÅTTE lese teksten. Teksten blir stående, men bilder og symboler bærer meningen.

- **Varen og prisen som bilde:** stor tegning av varen (🥐) med prisen som mynter ved siden av, for eksempel en 5-mynt og tre 1-mynter for 8 kr, i tillegg til tallet.
- **Myntene ser ut som mynter:** runde mynter i ulike størrelser og farger etter verdi (1, 5, 10, 20) og en seddel for 50. Tallet står på hver mynt.
- **Disken fylles synlig:** myntene man trykker på, glir ned på disken. En fremdriftslinje eller «krukke» viser hvor mye som er betalt i forhold til prisen. Den blir grønn når nok er betalt.
- **For lite eller for mye med symboler:** rød pil eller tom del av krukka når det mangler. Når det er betalt for mye, vises de ekstra myntene markert som «tilbake».
- **Vekslepenger som bilde:** spørsmålet «hvor mye får du tilbake?» vises også som regnestykke med mynter: betalte mynter minus pris, med tomrom for svaret.
- **Ikke nok penger:** lommeboka vises tom eller med for få mynter, med et rødt kryss over varen. Ingen tekst nødvendig.
- **Tydelig når svaret er riktig:** stort grønt hake-symbol ✅ og glad lyd, stjerner/konfetti som spretter, varen hopper ned i en pose, og gutten sier «Riktig!». Galt svar: mild rist, oransje (ikke rødt og skummelt) og et nytt forsøk.
- Samme stil brukes senere i billettluka.

## Avklart 28. november 2026 (svar på spørsmålslista)

Byggeområdet
- Alle kan flytte og rive alt, også det andre har bygget. Det vises hvem som bygde hva.
- Priser: vei 2 kr, blomst 2 kr, gjerde 3 kr, tre 5 kr, utedo 20 kr, stabbur 30 kr, kiosk 40 kr, tømmerhus 40 kr, byhus 50 kr, låve 60 kr.
- En kiosk man bygger, selger det samme som kiosken på Torget.
- Husene kan snus en kvart runde med en knapp.
- De to nye kartene heter **Nybygda** og **Ludvigs bygd**.

Billettluka
- Står som et nytt sted ved Besøkssenteret i Byen, merket med 🎮.
- En besøkende venter 30 sekunder før den går. Ansiktet blir sintere og sintere. Det koster ingenting når noen går, man går bare glipp av salget.
- En vakt er 8 besøkende.
- Stjerner: 3 hvis alle fikk billett og ingen gikk, 2 hvis én eller to gikk, ellers 1.
- Inntil 10 besøkende går rundt på kartet samtidig. De går mellom stedene og forsvinner etter noen minutter.
- Én ekstra besøkende i køen per tredje hus i byggeområdet, høyst 8 ekstra.

Rekkefølge (bestemt av Claude)
1. Tydeligere og mer visuell kioskbetaling (liten, og gjenbrukes i billettluka).
2. Parkkasse ved siden av lommeboka.
3. Billettluka med kø, tidspress, stjerner og besøkende på kartet.
4. Nybygda og Ludvigs bygd (to nye kartruter øverst).
5. Byggemeny: vei, hus, snu, flytte, rive, felles lagring.
6. Kiosk og utedo man bygger, virker. Flere hus gir flere besøkende.

## Avklart og bygget 28. november 2026: billettluka uten tidspress, og besøkende som bruker penger

Billettluka
- Ingen tidsvindu lenger. De besøkende venter så lenge det trengs og går aldri fra køen.
- Tålmodighetsmåleren og de sure ansiktene fjernes. Alle i køen smiler.
- Stjerner telles etter riktige svar på første forsøk: ingen feil gir 3, én eller to feil gir 2, ellers 1.
- Teksten «ikke la folk vente for lenge» fjernes fra introen.

Besøkende i parken (passiv inntekt)
- De besøkende bruker penger i parken. Parkkassa får **10 kr hvert 5. minutt totalt**, uansett hvor mange besøkende det er.
- Det kommer bare penger når det er minst én besøkende i parken.
- Pengene kommer bare mens noen spiller. Ingenting regnes ut for tiden spillet er lukket.
- Telles bare én gang selv om flere spiller samtidig. Serveren holder styr på når det sist ble betalt (egen nøkkel, for eksempel `mh:trickle`).
- De besøkende blir i parken i **20 minutter** før de går hjem.
- Når det betales, spretter en mynt med «+10» opp over en besøkende, med et lite pling.
- De besøkende kan også gå inn i Nybygda og Ludvigs bygd og handle i kioskene som er bygget der.

## Bygget 28. november 2026: små skjermer (mobil)

- Liten skjerm: den korteste siden er under 600 piksler. iPad er uendret.
- Minikartet er skjult bak en rund knapp 🗺️ øverst til høyre. Trykk for å åpne og trykk igjen for å lukke. Trykk på minikartet for å åpne det store kartet.
- Ingen synlig styringsring. Trykk på kartet, så går gutten dit (en blinkende ring viser målet). Hold og dra hvor som helst for å styre som før.
- Gutten stopper hvis han går seg fast. Piltaster og dra avbryter turen.
- Målere, lommebok og parkkasse er uendret foreløpig.
- Minispill på lave skjermer (mobil på langs): mindre dialoger som kan rulles, og tallplata står ved siden av spørsmålet, så OK alltid synes. På høykant vises «snu telefonen».
- Eldre iPad (iOS 12): bruker ikke `inset` i CSS, og har en liten erstatning for pointer-hendelser laget av berøringshendelser, så styringsringen, byggingen og minispillene virker.

## Avklart og bygget 28. november 2026: hakking på eldre enheter

Problemet: på den gamle iPaden (iOS 12) går det frys, hopp, frys, hopp hele tiden mens gutten går. Mest sannsynlig årsak er at de store SVG-kartene (opptil 240 kB) tegnes på nytt hver gang kameraet flytter seg, og at iPaden ikke blir ferdig før neste bilde.

Løsningen er delt, så nye enheter ikke taper noe:
- Gamle eller trege enheter får kartene som ferdige bilder (PNG eller JPG) i stedet for SVG. Kollisjoner og alt annet er uendret.
- Nye enheter beholder SVG som før og er like skarpe.
- Lett modus slår seg på av seg selv på gamle eller trege enheter (for eksempel iOS 12, eller når det er få bilder per sekund en stund). I lett modus er det ingen blinking, puls eller skygger som går hele tiden.
- Minikartet og det store kartet får små bilder for alle enheter i stedet for hele SVG-kartene.
- Kameraet rundes av til hele piksler, og skalaen endres ikke mens man går.
- Lagring og nettverk spres, så de ikke kommer i samme bilderute.
- Et lite skript lager bildene fra SVG-kartene, så det er lett å lage dem på nytt når et kart endres.
- Teller for bilder per sekund i et hjørne, bare når adressen slutter med ?fps. Brukes til å måle på den gamle iPaden før og etter.

Slik ble det bygget:
- Bildene ligger i bilder/: kartN.jpg (2400 × 1650) for lett modus, kartN-mid.jpg til det store kartet og kartN-lite.jpg til minikartet. Lages med sh verktoy/lag-kartbilder.sh (trenger rsvg-convert og ImageMagick). Kjør skriptet hver gang et kart endres.
- Lett modus slås på for iOS 12 og eldre, med ?lett i adressen, eller av seg selv hvis spillet går under 24 bilder per sekund to ganger på rad (3 sekunder hver gang). Valget huskes på enheten. ?lett=0 slår det av og glemmer det.
- Kartet, de besøkende og de andre spillerne har egne lag, så kartet ikke tegnes på nytt når noe flytter seg. Prikken i minikartet flyttes bare når den flytter seg synlig.
- Telleren (?fps) står nederst på midten og viser LETT når lett modus er på.

## Avklart og bygget 28. november 2026: mindre status, gå via det store kartet, symboler

1) Mindre statusfelt (alle skjermer, både mobil og iPad)
- Øverst til venstre står bare én tynn stripe som alltid synes: lommeboka («🪙 20») og tre små målere for brød, vann og do ved siden av hverandre.
- BYTT (spilleren) og parkkassa skjules. Et trykk på stripa åpner hele statusen som i dag, og et nytt trykk lukker den.
- Det som blinker eller varsler (tom mat, drikke, må på do) skal fortsatt synes selv om statusen er lukket.

2) Gå via det store kartet
- Enkelttrykk på det store kartet lukker det.
- Dobbelttrykk på et sted lukker kartet, og gutten går selv dit uten at man styrer, også til et annet kart. Man ser ham gå hele veien, også over kartkanten.
- Han går ganske fort, omtrent dobbelt så fort som vanlig, og finner vei rundt hus, gjerder og vann.
- Ingen ring viser målet (fjernet 28. november etter ønske). Piltaster, styringsringen eller dra stopper turen.
- Trykker man på et sted han ikke kan stå (et hus eller vann), går han til nærmeste ledige plass.

3) Symboler i stedet for tekst på det store kartet
- Tekstene ved symbolene (UTEDO, KIOSK, spillnavn) fjernes. Bare symbolene står igjen.
- «DU ER HER» og navnene på seksjonene (Byen, Setrene osv.) blir stående.
- Under kartet står en rad med knapper: 🎮 Spill, 🏪 Kiosk, 🚽 Utedo, 👥 Spillere, 🔨 Bygget.
- Trykk på en knapp, så blir de symbolene større og blinker, og de andre blir svakere. Nytt trykk slår det av.
- Bygget slik: veien finnes med et rutenett på 20 piksler over alle seks kartene (A*), og ruta rettes ut der det er fri sikt. Går han seg fast, finner han ny vei (opptil tre ganger), ellers stopper han. Spill på det store kartet viser spillets eget symbol, med små stjerner under når de er tatt.

## Avklart og bygget 28. november 2026: toppliste

- Topp 10 per lek: Fiske, Hogg ved, Eplejakten, Hest og kjerre og Billettluka. Kioskene er ikke med.
- Skåren er kronene man tjener i runden: fisk solgt, ved solgt, epler plukket, kroner fra kjerra og billettpenger.
- Hver linje viser plass, skår, navn (spillerbokstaven med fargen sin) og dato som «28. nov».
- Alle runder teller, så samme spiller kan stå flere ganger. Med bare fem spillere ville ett resultat per spiller aldri gitt mer enn fem linjer. Ved lik skår står den eldste først.
- Lista vises på kortet før man starter en lek, og i en egen 🏆 knapp på det store kartet med alle lekene.
- Når en runde kommer inn på lista, får man beskjed («NY REKORD!» for førsteplass, ellers «DU KOM PÅ TOPPLISTA SOM NR. 4»).
- Lagres på serveren (nøkkel som begynner på mh:top:), felles for alle. Uten nett lagres lista lokalt på enheten.

## Avklart og bygget 28. november 2026: sju nye spill

Ludvig valgte 1, 3, 4, 10, 12, 17 og 18. Alle penger går til lommeboka, og skåren på topplista er kronene fra runden. Ingen tidspress på regnestykkene. Regningen følger vanskelighetsgraden (nivå 1: pluss opp til 10, nivå 2: pluss og minus til 20, nivå 3: til 50, nivå 4: til 100, nivå 5: til 150). Stjerner: alle regnestykker riktige på første forsøk og ingen feil gir 3, én eller to feil gir 2, ellers 1.

- 1 Postmuseet, Sorter brevene: 12 brev med husnummer. Trykk på riktig postkasse. Nivå 1 og 2: kassene har hvert sitt husnummer. Nivå 3 og over: kassene har tallområder (for eksempel 1–49, 50–99, 100–149). 2 kr per brev som havner riktig første gang, og et stykke til slutt om hvor mange brev som ble sortert.
- 3 Håndverkskvartalet, Lag en stol: lag 2 stoler. Sag 4 bein ved å dra fram og tilbake, regn ut hvor mange spiler stolen trenger, velg farge og selg stolen. Fra nivå 3 skal du også regne ut vekslepengene.
- 4 Dronning Sonjas barndomshjem, Finn lekene: 8 til 12 leker er gjemt i et rom. Trykk på dem. Etter hver tredje leke kommer spørsmålet «hvor mange er igjen?». Etter en stund lyser et hint. 1 kr per leke og 2 kr per riktig svar.
- 10 Hyttegrenda, Bygg en hytte: en stokk glir fram og tilbake, og du trykker for å slippe den på veggen. Lander den for langt ut, ruller den av. Halvveis kommer stykket «du trenger N, du har X, hvor mange mangler?». Til slutt kommer taket. 2 kr per stokk og 3 kr per riktig svar.
- 12 Nordre tjernet, Mat endene: endene vil ha et visst antall brød (en boble viser tallet). Først regner du ut hvor mange brødbiter du trenger, så trykker du på endene for å kaste brød. En and som får for mye, blir mett, og det teller som feil. 3 runder.
- 17 Breisjøen, Ro om kapp: trykk venstre og høyre åre om hverandre (eller piltastene) for å ro mot en datamaskinbåt. Ved hver av de tre bøyene kommer et stykke, og riktig svar gir fart. Seier gir 15 kr, mål gir 5 kr, og hver riktig bøye gir 2 kr.
- 18 Øygarden, Fang hønene: høner løper rundt i tunet. Trykk på dem for å fange dem. Så teller du eggene i redene og selger dem.
- Spillene står på topplista med egne navn, og serveren tar imot resultatene deres.

## Bygget 28. november 2026: forbedringer av de nye spillene (gjennomgang for moro og iPad)

- Alle minispill: på eldre eller trege enheter (lett modus) tegnes spillene med vanlig oppløsning i stedet for dobbel, og emoji tegnes én gang og gjenbrukes. Begge deler gir jevnere spill på gammel iPad.
- Sorter brevene: brevet kan dras til postkassen (trykk på kassen virker fortsatt). Hver fjerde er en pakke som gir 4 kr. Tre riktige på rad gir 1 kr ekstra, og flammer viser rekka.
- Lag en stol: stolen males med fingeren. Velg farge, gni over stolen, og fargen fyller den nedenfra.
- Finn lekene: navnet på leka leses opp og vises når du finner den, og lekene du har funnet, står øverst.
- Bygg en hytte: en stokk rett på midten gir PERFEKT og 1 kr ekstra, med gnister. Ferdig hytte får flagg og røyk fra pipa.
- Mat endene: andunger svømmer etter endene, en fisk hopper av og til, og noen ganger kommer en gullfarget and med krone som gir 3 kr.
- Ro om kapp: du ror mot bestemor. Båtene har kjølvann, ekstra fart vises med flammer, og det sies fra når ledelsen skifter.
- Fang hønene: en rask hane som galer, og som gir 3 kr ekstra når du fanger den.
- De fem eldste spillene (fiske, ved, eplejakt, kjerre, billettluka) er bare endret med raskere tegning.

## Avklart og bygget 28. november 2026: egen bakgrunnsmusikk i hvert spill

- Musikken lages i nettleseren (Web Audio) som parkmusikken, uten lydfiler.
- Når et spill starter, stopper parkmusikken og spillets egen melodi begynner. Går man ut, kommer parkmusikken tilbake.
- Spillmusikken er litt lavere enn parkmusikken. Den spiller videre som vanlig mens regnestykkene står på skjermen.
- Mens noe leses opp, spiller musikken lavere, så stemmen høres.
- ♪ knappen slår all musikk av og på som før.
- Stiler: Fiske rolig vals med dråper, Hogg ved tung marsj, Eplejakten lekende og spent, Hest og kjerre galopp med hovslag, Billettluka og kioskene glad handlemusikk, Sorter brevene travel og hoppende, Lag en stol rolig snekkermelodi med små bank, Finn lekene spilledåse, Bygg en hytte fjellmusikk med bordun, Mat endene myk med fuglekvitter, Ro om kapp rask puls som går fortere når man ror fort, Fang hønene polka.
- Bygget slik: sangene ligger i musikk.js (én funksjon per spill som legger inn én takt om gangen). Spillmusikken går gjennom en egen kanal uten ekko og med 70 prosent styrke. Når musikken er av, lages det ingen toner.

## Bygget 28. november 2026: bedre plass på mobil

- På små skjermer er tittel, knapper, statusstripe, skiltet med stedet, SPILL-knappen og hammeren mindre, så kartet synes.
- På mobil på høykant står tittelen under knappene til høyre, så den ikke dekker kartknappen og musikkknappen.
- Safari på iPhone og iPad lot siden zoomes med to fingre, så knappene havnet utenfor skjermen. Zoom med to fingre stoppes nå, dobbelttrykk på knapper zoomer ikke, og hvis siden likevel er zoomet, settes den tilbake.

## Avklart og bygget 28. november 2026: spill for flere på hver sin enhet

Valgt: 1 Regnekamp, 2 Gjemsel og 3 Felles parkmål. Send gave venter. Der det ikke kom svar, brukte jeg forslagene mine.

1) Regnekamp i Skolestua (nummer 13)
- Ved Skolestua ser du hvem som spiller nå, og kan utfordre en av dem. Den andre får en invitasjon med JA og NEI, uansett hvor de er (ikke midt i et annet spill).
- Begge får ti stykker på sitt eget nivå. For hvert stykke får den som svarer riktig raskest, poenget. Tiden måles på hver enhet, så forsinkelse på nettet ikke betyr noe.
- 1 kr per poeng, og vinneren får 5 kr ekstra. Den som er ferdig først, venter på den andre (opptil 2 minutter).

2) Gjemsel (knapp på det store kartet)
- Du velger hvem du vil leke med. Den som inviterer, gjemmer seg, og den andre leter.
- Den som gjemmer seg, har 45 sekunder til å gå et sted og trykke GJEM MEG, og står så stille. Den som leter, venter mens det telles ned.
- Den som leter, ser ikke den andre på kartet, men får hint: ISKALDT, KALDT, LUNKENT, VARMT, KOKENDE. Funnet når man er nær nok på samme kart.
- Den som leter, får mer jo fortere det går (12 kr ned til 3 kr). Den som gjemmer seg, får 2 kr pluss 1 kr per halve minutt, høyst 10 kr. Ikke funnet etter 5 minutter: den som gjemte seg, vinner.

3) Felles parkmål
- Alt parkkassa tjener (billetter, besøkende, kiosker) teller mot et felles mål: 500, 1000, 2000, 4000 og så videre. Bygging trekker ikke fra.
- Målet vises med en liten måler. Når det er nådd, kommer fyrverkeri hos alle.
- Belønning: 500 kr låser opp KARUSELL, 1000 kr låser opp LEKEPLASS, 2000 kr låser opp FONTENE i byggemenyen. De teller som hus og gir flere besøkende.

## Bygget 28. november 2026: turer fra det store kartet følger stiene

- Når gutten går av seg selv (dobbelttrykk på det store kartet), bruker han stiene på kartet. Han går bare utenfor stien det første stykket inn til stien og det siste stykket fram til stedet du trykket.
- Stiene leses fra kartene (elementene med sti-fargen #dcbd84) og lagres i stier.js. Kjør python3 verktoy/lag-stier.py når et kart endres.
- I Nybygda og Ludvigs bygd teller veiene dere har bygget, som sti.
- Å gå utenfor stien koster 14 ganger mer i veivalget, og snarveier langs en sti må ligge på stien.
- Gjemsel (lagt til 28. november): når du har gjemt deg, følger kameraet ditt den som leter, også over til andre kart. Din egen gutt står stille der du gjemte deg og vises bare når kameraet er på det kartet. Når leken er slutt, er du tilbake der du gjemte deg.
- Gjemsel for flere (lagt til 28. november): den som starter, velger alle som skal være med (én eller flere) og hvem som skal lete (også seg selv). De andre gjemmer seg. Leken starter når den som leter og minst én som gjemmer seg, har sagt ja. Sier den som leter nei, avlyses leken.
- Den som leter, ser «FUNNET 1 AV 3» og hint til den nærmeste som ikke er funnet. Hver som blir funnet, får beskjed og pengene sine med en gang og kan gå fritt igjen. Leken er over når alle er funnet eller tiden er ute.
- Den som leter, får 12 kr ned til 3 kr for hver som blir funnet, og 2 kr ekstra hvis tiden går ut.

## Bygget 29. november 2026: gjennomgang og testing av alle spill

- Alle 13 spillene er kjørt automatisk på flere nivåer (en robot som trykker og svarer). Ingen feil i noen av dem.
- Fiske: når det ikke er fisk i nærheten av duppen, sveiver han inn av seg selv etter 3,5 sekunder (og etter 15 sekunder hvis fisken aldri kommer fram). Før kunne man bli stående og vente for alltid. Det koster ikke et kast.
- Alle spill: knappen SPILL IGJEN 🔁 på sluttskjermen starter samme spill på nytt med en gang.
- Alle spill: TILBAKE midt i et spill må trykkes to ganger (første trykk viser «TRYKK IGJEN FOR Å AVSLUTTE»), så man ikke mister spillet ved et uhell.
- games/common.js har en liten testkrok (MG.test) som bare brukes av testene. I vanlig spill er den tom.

## Avklart 29. november 2026: Pinnsvinet og eplene (ikke bygget ennå)

- Ligger på Øygardssetra (nummer 9), med mindre noe annet blir bestemt.
- Et pinnsvin triller en trillebår fram og tilbake langs bakken. Det styres ved å dra med fingeren (piltaster på tastatur).
- Eplene faller fra treet: først ett og ett, så to samtidig og etter hvert tre, og fortere jo lenger man holder ut.
- Man kan miste fem epler til sammen. Fem eple-ikoner viser hvor mange som er igjen.
- Gulleple gir ekstra (5 kr). Råttent eple skal man ikke ta: tar man det, teller det som et mistet eple. Råtne epler som faller i bakken, teller ikke.
- Ingen regnestykker. 1 kr per to epler, og eplene teller på topplista.

## Bygget 29. november 2026: Pinnsvinet og eplene (9) og Bilrace med Lynraketten (5)

Pinnsvinet og eplene (Øygardssetra):
- Bygget som avklart over. Eplene rister litt i treet før de faller, så man rekker å se dem. Inntil 1 eple om gangen de første 8, så 2, så 3 og til slutt 4. Fallfarten øker med hvert eple.
- Topplista viser antall epler (ikke kroner).

Bilrace med Lynraketten (OL-museet). Ingen regnestykker. Bilen er en egen superbil, ikke Il Tempo Gigante fra Flåklypa (den kan vi ikke bruke). Navnet kan byttes når Ludvig har funnet på et.
- Banen ses ovenfra og har svinger. Tre runder. Styr ved å dra fingeren dit bilen skal kjøre (piltaster virker også). Utenfor banen går det saktere.
- Før start: trykk tre ganger for å sveive i gang motoren. Ved start og ved hver ny runde stiler bilen seg på bakhjulene, og to hjelpere må hoppe på panseret (trykk to ganger). Da smeller den ned og får ekstra fart en liten stund.
- Alene: tre datamaskinbiler. Med andre: velg hvem du vil kjøre mot og trykk INVITER. Når noen har sagt ja, trykker den som inviterte START LØPET. Hver kjører på sin egen enhet og ser de andre bilene.
- Stiler en annen spillers bil seg, står det HJELP! over den. Trykker du der, hopper en hjelper på panseret hennes.
- 1. plass 15 kr, 2. plass 10 kr, 3. plass 7 kr, ellers 5 kr. Er alle andre i mål, avsluttes løpet 30 sekunder senere.
- Serveren: bilrace bruker flerspillkanalen (kind bil), med players, joined og out som i gjemsel. Den som inviterte, setter st til play.
