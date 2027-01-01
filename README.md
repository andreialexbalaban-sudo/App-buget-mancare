# App-buget-mancare

# Chibzuit — aplicație locală de cumpărături și rețete (PWA)

Aplicație web care rulează pe iPhone (inclusiv fără internet), găzduită gratuit pe GitHub Pages. Prețurile actualizate din aplicație sunt comune tuturor, printr-o bază de date Firebase.

## Ce face aplicația
- Primește bugetul în lei, numărul de persoane, zile și mese pe zi, magazinele alese, tipurile de bucătărie preferate (ex. mediteranean, asiatic, românesc), modul de buget (automat, economie maximă, echilibrat sau confort), prioritatea nutrițională (automat, mai multe proteine, mai multe fibre sau echilibrat), regimurile (intoleranță la lactoză, alergie la lapte, fără gluten, fără ou, vegetarian, vegan, de post, post cu pește) și alimentele de evitat.
- Propune rețete care se potrivesc filtrelor și încap în buget, încercând să refolosească ingredientele comune.
- Când bugetul permite, folosește cam 80–90% din el, cu rețete mai bogate și mai puține repetări. „Economie maximă” rămâne la cel mai ieftin.
- La buget mic (mod automat), dacă o rețetă ar ieși de prea multe ori, alege un plan mai variat cu rețete ieftine, până la 90% din buget. Dacă nici așa nu se poate, îți spune de câte ori se repetă.
- Dacă repetarea vine din filtre (prea puține rețete rămase), o spune în orice mod de buget, cu câte rețete au rămas și ce poți schimba.
- Echilibrează meniul: cel mult 7 ouă de persoană în fiecare săptămână a planului (la planuri de până la 4 zile, cel mult 4) și același ingredient principal (pui, porc, vită, pește, linte, fasole, năut, ouă) în cel mult 40% din prânzuri și cine. Schimbă doar ce e peste limită, fără să treacă de 90% din buget și fără să lase bani nefolosiți în plus; favoritele rămân. Doar dacă ouăle nu încap altfel, poate folosi și restul bugetului (niciodată peste el). Când banii ajung doar pentru o parte din mese, ouăle se împart pe săptămâni, fără schimbări pe listă. La buget foarte mic sau cu filtre stricte limita poate fi depășită, iar „Schimbă rețeta” rămâne alegerea ta.
- Timpul de gătit: mută gătelile între zile ca o zi să treacă cât mai rar de 90 de minute (aceleași rețete, aceeași listă). O rețetă care singură durează atât rămâne.
- Obiectivul „Automat” (implicit): sub 7,50 lei pe porție pune proteinele pe primul loc, altfel „Echilibrat” (mult mai multe fibre). Dacă proteinele ies sub 50 g pe zi de persoană (la 2 sau 3 mese), apare un avertisment.
- Obiectivul „Mai puțin zahăr și făină albă”: preferă rețetele cu puțină pâine, lipii, orez, făină albă, griș, pesmet, zahăr sau miere (leguminoasele, ovăzul, pastele integrale, cartofii și legumele nu intră aici). Ca garnitură alege întâi paste integrale, cartofi sau mămăligă; pâine, lipie sau orez doar dacă porția ar rămâne sub 80% din ținta de calorii. E o preferință, nu o limită: la bugete mici efectul e mai mic.
- Limite pe porție, la orice obiectiv: cel mult 80 g carbohidrați din făinoase albe și zahăr (cam 100 g orez crud), 120 g pâine și 15 g zahăr sau miere. Porțiile mărite și garniturile se reduc până la aceste limite, iar apa din pași scade odată cu orezul.
- La regimuri înlocuiește produsele nepotrivite (ex. variante fără lactoză, vegetale sau fără gluten); dacă nu există înlocuitor, scoate rețeta. Rețetele cu alimente scrise la „de evitat” sunt scoase (înțelege și „fructe oleaginoase”, „proteina din lapte”, „albuș de ou” etc.). Ce nu recunoaște apare într-un avertisment deasupra planului; pentru afecțiuni (ex. diabet) cere alimentele de evitat. „Porumb” scoate și mălaiul. Unde e cazul, îți amintește să verifici eticheta.
- „Rapid” bifat singur, fără alte bucătării, alege din toate rețetele de cel mult 30 de minute. Bifat împreună cu altele, e o bucătărie ca ele.
- „De post” scoate carnea, peștele, lactatele și ouăle (mierea rămâne); „Post cu pește” lasă și peștele și pune cel puțin o masă cu pește în fiecare săptămână, dacă încape în buget (când altfel nu încape, o gătire pentru 2 mese se desface în două). La „Schimbă rețeta” propune întâi alt pește, iar dacă nu are, spune că săptămâna rămâne fără. Zilele fără ulei nu sunt tratate.
- La unele rețete adaugă garnitură (pâine, orez, paste, mămăligă etc.), iar porțiile sărace în calorii le mărește (cel mult de 1,5 ori).
- Gătit o dată pentru 2 mese (se poate alege „La fiecare masă”): ce gătești seara mănânci și a doua zi la prânz, iar cu o singură masă gătită pe zi, o mănânci și a doua zi. Micul dejun și unele rețete se gătesc mereu proaspăt. Gătirile se așază pe zile ca același fel să nu apară de două ori în aceeași zi, când se poate (aceeași listă de cumpărături).
- Ciorbele și supele limpezi (nu cele cremă, nu gazpacho; se recunosc după nume) se fac, la „O dată pentru 2 mese”, într-o oală mai mare: 3 zile pentru 1–2 persoane, 2 de la 3 în sus, câte o masă pe zi (se gătește seara și se mănâncă apoi la prânz; cu o singură masă gătită pe zi, zi de zi). O oală apare o singură dată într-un plan și se numără o dată la repetări; nu se gătește pentru o singură masă decât dacă altfel masa ar rămâne goală. La „Schimbă rețeta” intră altă ciorbă sau, dacă nu mai e niciuna, feluri de cel mult 2 mese; o rețetă proprie pusă peste o oală de 3 mese ia doar masa aleasă.
- Cantitățile din pașii rețetei sunt calculate pentru numărul de persoane ales, și cele scrise în litere.
- La rețetele care cer o noapte de pregătire (ex. năut la înmuiat) scrie „începe de cu seară” pe card, pe ziua pliată și în lista trimisă.
- Sus în formular sunt bugetul, persoanele, zilele, regimurile și alimentele de evitat; restul stă în „Mai multe opțiuni”, cu un rezumat a ce e ales acolo. Până la primul plan calculat, sus e un card cu niște cifre de exemplu în gri, marcate „ex.” (devin normale când schimbi ceva sau calculezi), cu butonul mare „Începe planul” și un mesaj cu ce ai de făcut; nu apare nicio listă. După primul plan, setările stau într-un rând mic, cu „Schimbă”.
- Cât calculează, butonul arată „Calculez…”. După „Calculează planul” formularul se strânge într-un singur rând („400 lei · 4 persoane · 7 zile · Schimbă”). Rămâne strâns și când revii în aplicație după cel puțin un minut (telefonul ține pagina în fundal); la prima folosire, cât completezi și n-ai calculat încă, rămâne deschis. Sus apar „Total” și „Rămân” și un mesaj scurt despre buget; restul (mese acoperite, cost pe persoană pe zi, nutrienți, explicații) e în „Detalii” (avertismentele rămân la vedere).
- Afișează lista de cumpărături comasată, pe magazine și categorii pliabile, un produs pe rând, cu butonul mare „Trimite lista” (Mesaje, WhatsApp) și „Copiază”. La fiecare produs, cantitatea cu ▾ deschide prețul pe pachet, cât folosești și „Am deja în casă”.
- Cantitățile se scriu cu virgulă: gramele și mililitrii întregi, bucățile în sferturi (sub una) sau jumătăți, rotunjite în sus. În lista de cumpărături: de la 1000 g sau ml în sus se scriu în kg sau l, un singur pachet apare fără „1 ×”, „×” rămâne la mai multe pachete (la g și ml cu totalul în paranteză), iar verdețurile la legătură apar ca „2 legături”.
- Un magazin în plus apare doar dacă aduce măcar 10 lei economie (se verifică toate combinațiile de magazine bifate). La buget mic rămâne și pentru mai puțin (de la 2 lei), dacă fără el lista ar trece de 90% din buget. Sub total arată cât ar costa aceeași listă luată dintr-un singur magazin.
- Poți adăuga pe listă produse proprii (detergent, hârtie). Nu intră în total; cele bifate dispar după „Am făcut cumpărăturile” sau a doua zi.
- Dacă bifezi mai mult de 3 magazine, te avertizează că drumul poate costa mai mult decât diferența de preț.
- Permite actualizarea prețului și a gramajului direct din listă (sau vânzare la kg), separat pentru fiecare magazin. Cu parolă salvezi direct pentru toți; fără parolă trimiți o propunere, pe care o vezi doar tu până o aprobă adminul. Și salvarea, și propunerea sunt pentru orașul ales.
- Dacă prețul scris e cu peste 30% mai mare decât cel din listă, întreabă „E o variantă mai scumpă?”. La „Da” rămâne prețul tău, doar pe telefonul tău, și pleacă anonim un raport. Adminul vede media la „Variante mai scumpe” abia când sunt rapoarte de la cel puțin 3 telefoane din același oraș din ultimele 90 de zile; după aprobare o folosește cine bifează „Cumpăr de marcă” („Mai multe opțiuni”).
- „Rețetele mele” (în Meniu): scrii numele felului, aplicația propune ingredientele pornind de la rețete care există (cele aprobate și ale tale, felurile obișnuite din `feluri`, apoi cele 400 din `date.json`), le corectezi, bifezi că le-ai verificat și salvezi. Rețeta e a ta imediat și pleacă la admin; aprobată, o primesc toți; respinsă sau neaprobată în 7 zile, rămâne doar pe telefonul tău. Cantitățile confirmate nu sunt modificate de planificator. Ce nu e în aplicație intră la „De cumpărat separat”, fără preț; o rețetă care are așa ceva obligatoriu nu intră singură în plan (cu excluderi sau regim, nici cele cu ceva opțional).
- Modul „Admin”: adminul vede propunerile (de la cea mai veche, cu ziua, data și ora trimiterii) și le aprobă sau le respinge. La fiecare propunere arată și orașul; aprobarea salvează prețul doar pentru orașul acela. La „Mesaje / Feedback” vede mesajele (cele mai noi primele) și câte sunt necitite, cu „Marchează citit” și „Șterge”. Butonul „Admin” e ascuns; apare jos după ce scrii codul tău la buget și apeși „Calculează planul”. Codul doar arată butonul, protecția rămâne parola.
- Permite bifarea produselor puse în coș (rămân tăiate și după închiderea aplicației) și marcarea celor pe care le ai deja în casă (ies din total). La un plan nou în altă zi sau după cumpărături, ori când lista cere cu peste 10% mai mult decât atunci când ai marcat, întreabă „Mai ai în casă?”; până confirmi, produsul rămâne pe listă.
- Cămara: după „✓ Am făcut cumpărăturile” ține minte ce rămâne din produsele care rezistă (ouă, legume tari, mere și lămâi 14 zile; uscate, uleiuri, conserve nedesfăcute și congelate 90 de zile) și scade cantitățile din lista următoare. Lactatele, pâinea, carnea, peștele proaspăt și legumele perisabile nu se țin minte după cumpărături. Dacă ceva s-a terminat sau s-a stricat, apeși „Nu mai am” sau corectezi în „Cămara ta”. Dacă apeși butonul fără nicio bifă, toată lista se bifează, iar după o schimbare de rețetă se vede ce mai e de cumpărat. Ce ai bifat și a ieșit între timp de pe listă intră tot în cămară. Dacă mai bifezi ceva după buton, apare „✓ Am mai cumpărat”, care adaugă doar ce e în plus.
- Tot în „Cămara ta” poți adăuga ce ai deja, cu cantitate („Adaugă ce ai deja”); carnea, lactatele și legumele perisabile adăugate așa se țin minte 7 zile.
- La un plan nou în primele 2 zile după cumpărături întreabă dacă ai gătit din ele; cu „Nu, le am încă” scoate de pe listă ce ai deja.
- Planul rămâne salvat pe telefon până apeși „Calculează planul” sau „Alt meniu”; la redeschidere sau când revii a doua zi se actualizează doar prețurile și ce mai e în cămară. Dacă o rețetă din plan nu mai e permisă de filtre, face plan nou. Dacă după „Calculează planul” planul nou nu iese (ex. buget gol sau prea mic, niciun magazin bifat), apare doar motivul, fără planul vechi. Dacă nu iese „Alt meniu”, rămâne cel de dinainte, cu motivul deasupra.
- „Alt meniu” face alt plan cu aceleași setări. Aplicația ține minte ultimele 3 meniuri (cele schimbate cu „Alt meniu”, cele cumpărate, după 2 zile, și cele ale căror zile au trecut) și le evită, fără să piardă mese, să repete mai mult sau să treacă peste limitele de ouă, ingredient principal și pește. La buget mic schimbă doar rețetele pe care le poate înlocui.
- Pe net slab pornește din copia salvată dacă rețeaua nu răspunde în 3 secunde; versiunea nouă apare la următoarea deschidere.
- „Salvare / restaurare date” salvează într-un fișier planul, bifele, cămara, preferințele, favoritele, rețetele ascunse și bonurile și le încarcă înapoi (și pe alt telefon). Caseta apare abia după primul plan calculat; în aplicația de pe ecranul iPhone, îndemnul de la prima deschidere poate încărca o copie și înainte. Un fișier cu bucăți de pagină (HTML) în el este refuzat. În Safari pe iPhone, după primul plan apare deasupra casetei un îndemn despre ecranul principal, care se închide cu „Am înțeles”.
- Jos, deasupra notei reCAPTCHA, „Distribuie aplicația” deschide fereastra de partajare cu linkul aplicației; unde nu există o astfel de fereastră, copiază linkul. Trimite doar linkul, nimic din datele tale.
- Permite schimbarea unei singure mese („Schimbă rețeta”) cu altă rețetă de același tip, din aceleași bucătării, regimuri și excluderi, care încape în buget (la o gătire pentru mai multe mese se schimbă toate); lista și totalul se refac pe loc, iar „Revino la inițială” o aduce înapoi. „Calculează planul” face planul din nou. „Schimbă rețeta” propune întâi o favorită, apoi rețete care n-au fost în meniurile recente.
- „♡ Favorită” (sub rețetă): în planurile următoare ia locul unei rețete de același fel, chiar dacă ai gătit-o de curând, cât încape în buget și filtre. Intră o singură dată, fără repetări în plus.
- „✕ Nu-mi place” (sub rețetă): rețeta se înlocuiește pe loc în toate mesele și nu mai e aleasă. O readuci din lista „Rețete favorite și ascunse” de jos din „Meniu” (de unde scoți și favoritele) sau cu „Revino la inițială”.
- „Suma de pe bon” (sub „Am făcut cumpărăturile”): scrii suma și alegi „Doar mâncare” sau „Și produse pentru casă”. La „Doar mâncare” arată diferența față de estimare și cât rămâne din buget; bonurile aceluiași plan se adună. Ultimele 20 rămân într-o listă, doar pe telefon.
- Arată pe fiecare rețetă kcal, proteine, glucide, grăsimi și fibre estimate de persoană, plus media pe zi pentru mesele din plan.
- Arată „Autonomie maximă”: câte zile ai putea acoperi cu același buget în mod economie (până la 30, apoi „peste 30 de zile”). Nu e mai mică decât planul și se reface când schimbi cămara sau un preț.
- Rezultatele au două file, „Cumpărături” și „Meniu”. Zilele au dată (de la ziua în care ai făcut planul sau, dacă apeși mai târziu „Am făcut cumpărăturile”, de atunci), iar ziua de azi e evidențiată și deschisă. Celelalte zile sunt pliate, cu numele felurilor.
- Arată de când sunt prețurile de bază (`pricesDate` din `date.json`); un preț editat de peste 2 luni primește un avertisment.
- Orașul: în formular alegi orașul în care faci cumpărăturile (București sau o reședință de județ). E obligatoriu la „Calculează planul” și la schimbarea unui preț, se ține minte pe telefon și apare în rândul de sus, lângă buget, și în fereastra de preț. Un preț aprobat se aplică doar în orașul lui; celelalte produse au prețul de bază, cules mai ales din București (în alt oraș scrie asta lângă numele magazinului).
- Prânzul și cina nu folosesc rețete de mic dejun (doar dacă filtrele nu lasă niciun fel principal).
- Dacă bugetul acoperă mai puțin de jumătate din mesele cerute, sus apare „Buget prea mic”, cu cât se poate acoperi; lista rămâne dedesubt. Dacă nu ajunge nici pentru o masă, apare doar mesajul.
- Butonul „i” de lângă „Rămân” explică suma rămasă: de la 20 lei în sus apare „Buget liber” (gustări, pofte, mici diferențe de preț la raft); sub 20 lei, sau dacă planul nu acoperă toate mesele, apare doar nota că pot exista diferențe de preț la raft.
- Română și engleză, din butoanele RO / EN din antet (nu se schimbă singură după limba telefonului; alegerea se ține minte pe telefon). Se traduc ecranele, produsele, bucătăriile, felurile și rețetele; excluderile și titlurile rețetelor tale se pot scrie și în engleză. Planul rămâne același la schimbarea limbii. Rețetele scrise de utilizatori și ecranele adminului rămân în română.
- Butonul cu 3 liniuțe (dreapta sus) deschide o fereastră cu „Despre”, „Ghid de utilizare” și „Sfaturi la cumpărături”, iar jos de unde vin prețurile și formularul „Contact / Feedback” (mesaj de 5–1000 de caractere, plus un contact opțional; ajunge doar la admin). Textele sunt în `index.html`; trebuie actualizate când se schimbă funcțiile descrise acolo.
- Statistici anonime, văzute doar de admin („Statistici de folosire”): câte telefoane au deschis aplicația azi, ieri și de la început, pe zile și pe ore (ora României, ultimele 30 de zile). Fiecare telefon se numără o dată pe zi și în cel mult 3 ore pe zi. Telefonul conectat ca admin și roboții de căutare nu se numără.

## Arhitectura (cum circulă informația)

    0. PUBLICARE
       Urci fișierele pe GitHub → „Verifică fișierele” le
       testează → GitHub Pages le publică. sw.js ține o copie
       în telefon, pentru net slab și fără internet.
                  │
                  ▼
    1. EMIȚĂTOR (formularul din index.html)
       Buget, persoane, zile, mese, oraș, magazine,
       bucătării, mod de buget, nutriție, gătit, regimuri,
       excluderi, „Cumpăr de marcă”. Limba RO / EN (en.js).
                  │
                  ▼ (trimite cererea)
    2. MOTOR DE CALCUL (app.js, totul pe telefon)
       Scoate ce e de evitat și înlocuiește la regimuri,
       adaugă garnituri și ajustează porțiile, alege
       rețetele după buget și nutriție, ocolind meniurile
       recente, limitează ouăle și ingredientul principal,
       împarte gătitul pe zile, apoi face lista pe
       magazine, scăzând ce ai în casă și în cămară.
                  │ ▲
       (citește)  ▼ │ (întoarce datele)
    3. DATE
       a) date.json: magazine, ingrediente, prețuri de
          bază, feluri și rețete.
       b) Firebase, comune tuturor (citește oricine,
          scriu doar conturile cu parolă):
            preturi/comune, preturi/oras_…  prețuri aprobate
            retete/aprobate                 rețete aprobate
       c) Pe telefon (nu se sincronizează; se mută cu
          „Salvare / restaurare date”): preferințele,
          orașul, limba, copii ale prețurilor și rețetelor
          comune, lista curentă, ultimele meniuri, bifele,
          produsele din casă și cele proprii, cămara,
          cumpărăturile și bonurile, favoritele și
          ascunsele, rețetele și propunerile tale, sesiunea
          de editor sau admin (fără parolă), un cod aleator
          al telefonului și ce s-a numărat la statistici.
                  │
                  ▼ (trimite rezultatul)
    4. RECEPTOR (zona de rezultate din index.html)
       Total, „Rămân” și două file: „Cumpărături” și
       „Meniu”. „Am făcut cumpărăturile” trece ce rămâne în
       CĂMARĂ, care se scade din lista următoare (la 2).

    5. CE TRIMIT UTILIZATORII (fără cont) → Firebase
       preț propus ............... propuneri
       „variantă mai scumpă” ..... propuneri
       rețeta ta ................. retete_trimise
       Contact / Feedback ........ feedbackMessages
       deschiderea aplicației .... statistici (doar +1)
       plan calculat ............. statistici_planuri (+1)
                  │
                  ▼
    6. ADMIN (intră cu parolă, prin Firebase Authentication)
       Vede propunerile, rețetele, mesajele și statisticile.
       Ce aprobă ajunge la toți: prețul în preturi/…,
       rețeta în retete/aprobate.
       Cu contul de editor se salvează doar prețuri, direct.

    7. PROTECȚII
       - Regulile Firestore (mai jos): ce are voie fiecare.
       - Parolele stau doar în Firebase, nu în cod.
       - App Check (reCAPTCHA) verifică cererile; cât e pe
         „Monitoring” doar numără, nu blochează.
       - index.html (CSP) lasă să ruleze doar codul
         aplicației și reCAPTCHA.
       - Textul venit din afară e afișat ca text, iar o
         copie de siguranță cu HTML în ea nu se încarcă.

## Fișierele proiectului
- `README.md` — această schiță și regulile aplicației.
- `index.html` — structura ecranului și aspectul vizual (CSS inclus): Emițătorul, Receptorul, fereastra de editare a prețurilor, meniul (Despre, Ghid, Sfaturi, Contact), pagina de admin și ecranul de deschidere.
- `app.js` — logica aplicației: conectează formularul, Motorul de calcul, datele, prețurile comune și afișarea.
- `date.json` — baza de date editabilă manual:
  - **magazine** și **bucătării:** identificator și nume
  - **ingrediente:** nume, unitate/cantitate standard, preț estimativ de bază per magazin, kcal, proteine, glucide, grăsimi, fibre, etichete de excludere (alergeni/tip produs). `kcal`, `protein`, `carbs` (glucide, fără fibre), `fat` (grăsimi) și `fiber` sunt per 100 g sau 100 ml (la `buc`, per bucată); `kcal` e aproximativ, pentru produsul crud sau uscat (carnea cu os include osul, la conserve se numără doar partea scursă). Dacă lipsește `kcal`, `carbs` sau `fat` la un ingredient, rețeta nu afișează valoarea respectivă.
  - **pricesDate:** data la care au fost luate prețurile de bază (AAAA-LL-ZZ)
  - **feluri:** felurile obișnuite de la care pornesc propunerile din „Rețetele mele” (nume, alte denumiri, ingrediente, ce se cumpără separat, garnitură); nu intră singure în plan
  - **rețete:** nume, tip de bucătărie, nivel de buget, tip de masă, porții, timp de gătire, ingrediente cu gramaje, pași scurți; opțional `garnitura` (ce se poate pune alături), `proaspat` (nu se gătește pentru 2 mese) și `de_cu_seara` (se începe cu o seară înainte)
- `en.js` — traducerea în engleză: textele din `app.js` și `index.html` (cheile sunt textele românești), numele produselor, bucătăriile, felurile și rețetele. La un text sau o rețetă nouă adaugă și traducerea; fără ea, acel loc apare în română. Dacă schimbi un text românesc existent, actualizează și cheia din `en.js`.
- `manifest.json` — numele, culorile și setările pentru instalarea ca aplicație pe ecranul principal.
- `sw.js` — păstrează o copie a fișierelor în telefon pentru funcționare offline și pe net slab (Service Worker). `index.html`, `app.js`, `date.json` și `en.js` se schimbă împreună, ca să nu se amestece versiunile.
- `icon-192.png` / `icon-512.png` — iconițele aplicației (ecranul principal și fila din browser).
- `logo-*.png.png` — siglele magazinelor.
- `Retete noi Chibzuit.md` — rețetele adăugate (fără lapte și ouă, apoi Confort), cu sursele lor.
- `.github/workflows/` — unelte care adună prețuri din Monitorul Prețurilor într-un fișier de descărcat (se pornesc din tab-ul Actions și nu schimbă nimic în aplicație) și `verifica.yml`, care verifică singură fișierele la fiecare încărcare.

## Verificarea automată la încărcare
- După fiecare încărcare, în tab-ul Actions apare „Verifică fișierele”. Verde = în regulă. X roșu (și e-mail de la GitHub) = un fișier e stricat: deschide rularea, citește mesajul și urcă fișierul corectat.
- Verificarea nu oprește publicarea, doar anunță. De aceea urcă fișierele toate deodată și uită-te la rezultat.

## Actualizarea lunară a prețurilor
1. O dată pe lună: Actions → „Aduna preturi” → Run workflow (și „Aduna preturi speciale” pentru produsele fără lactoză, gluten sau vegetale).
2. Descarcă arhivele de la finalul rulării (`preturi-candidati`, `preturi-speciale`) și trimite-le lui Claude.
3. Primești lista scurtă cu ce s-a schimbat; după ce o aprobi, primești `date.json` cu prețurile noi și `pricesDate` actualizat.

## Prețurile comune (Firebase)
- Proiect Firebase: `cos-retete`. Prețurile aprobate stau în Firestore, în colecția `preturi`: documentul `comune` e Bucureștiul, iar `oras_galati`, `oras_iasi` etc. sunt celelalte orașe (se creează singure la prima aprobare). Un telefon citește doar documentul orașului ales. Propunerile care așteaptă aprobare stau în colecția `propuneri`; cele din alt oraș au câmpul `city` (fără el înseamnă București).
- Rețetele: cele trimise spre aprobare stau în colecția `retete_trimise` (id `telefon__rețetă`), cele aprobate în documentul `retete/aprobate` (încap câteva sute). Lista aprobată se citește cel mult o dată la 6 ore pe telefon, ca să nu consume din cota gratuită.
- Mesajele din „Contact / Feedback” stau în colecția `feedbackMessages` (`message`, `contact` opțional, `createdAt`, `read`, `appState`: oraș, limbă, versiune). Oricine poate trimite; doar adminul le citește, le marchează citite și le șterge. Folosesc aceeași verificare App Check ca restul cererilor.
- Prețurile de marcă (variante mai scumpe): rapoartele anonime stau tot în `propuneri`, cu id `telefon__var__magazin__ingredient` (în alt oraș: `telefon__var__oraș__magazin__ingredient`); media aprobată de admin se scrie în documentul orașului, la `v__magazin__ingredient`.
- Statisticile de folosire stau în colecția `statistici`: un document pe zi (`AAAA-LL-ZZ`, cu `telefoane`, `noi`, `h00`…`h23`) și `total` (`telefoane`, plus `h02` și `h05` = telefoane care au ajuns să deschidă aplicația în 2, respectiv 5 zile diferite). Sunt doar numărători, fără nimic despre persoană. Aplicația doar adaugă +1; citește numai adminul. Costă 1–4 scrieri pe zi de telefon. Fiind fără cont, cineva rău intenționat poate umfla cifrele.
- Planurile calculate se numără separat, în `statistici_planuri`, cu aceleași documente (pe zi și `total`): `planuri` = apăsări pe „Calculează planul” din care iese o listă, cel mult 3 pe zi de telefon; `cuPlan` = telefoane care au calculat măcar un plan. „Alt meniu” și telefonul de admin nu se numără. Costă cel mult 6 scrieri pe zi de telefon.
- Două conturi, cu parole diferite:
  - `editor@example.com` — salvează direct (parola o poți da unor persoane de încredere);
  - `admin@example.com` — salvează direct și aprobă sau respinge propunerile (parola o știi doar tu). Conectat cu el, aplicația se deschide pe pagina de admin (propuneri, rețete trimise, mesaje și statistici); „Vezi aplicația” te duce la restul, iar alegerea se ține minte.
- Fără parolă, oricine poate trimite propuneri; ele nu schimbă prețurile celorlalți până nu le aprobi. Nu primești notificări: le vezi când deschizi aplicația conectat ca admin.
- `date.json` are prioritate: dacă schimbi acolo prețul unui produs într-un magazin sau gramajul lui, editarea veche din aplicație nu se mai aplică.
- `apiKey` din `app.js` e publică prin design; protecția vine din parole (folosește parole lungi) și din regulile de mai jos.
- Dacă serverul nu răspunde sau se atinge limita zilnică gratuită, aplicația folosește ultimele prețuri salvate pe telefon. Limitele sunt de 50.000 de citiri și 20.000 de scrieri pe zi; cineva rău intenționat le-ar putea consuma trimițând foarte multe propuneri, rețete, mesaje sau statistici. „Enforce” la App Check, în Firebase, îngreunează asta. În cel mai rău caz salvarea se oprește până a doua zi, fără costuri.

Regulile bazei de date (Firestore → Rules → Publish):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null
        && request.auth.uid == 'UID_CONT_ADMIN';
    }
    function isEditor() {
      return request.auth != null
        && request.auth.uid == 'UID_CONT_EDITOR';
    }
    function validProposal(p) {
      return p.keys().hasOnly(['ing', 'store', 'price', 'size', 'bulk', 'base', 'baseSize', 'at', 'city'])
        && p.keys().hasAll(['ing', 'store', 'price', 'size', 'bulk', 'base', 'baseSize', 'at'])
        && p.ing is string && p.ing.size() <= 60
        && p.store in ['lidl', 'kaufland', 'carrefour', 'penny', 'mega']
        && p.price is number && p.price > 0 && p.price < 10000
        && p.size is number && p.size > 0 && p.size <= 20000
        && p.bulk is bool
        && (p.base == null || p.base is number)
        && p.baseSize is number
        && p.at is timestamp
        && (!('city' in p) || p.city in [
          'bucuresti', 'alba-iulia', 'alexandria', 'arad', 'bacau', 'baia-mare',
          'bistrita', 'botosani', 'brasov', 'braila', 'buftea', 'buzau',
          'calarasi', 'cluj-napoca', 'constanta', 'craiova', 'deva', 'drobeta-turnu-severin',
          'focsani', 'galati', 'giurgiu', 'iasi', 'miercurea-ciuc', 'oradea',
          'piatra-neamt', 'pitesti', 'ploiesti', 'ramnicu-valcea', 'resita', 'satu-mare',
          'sfantu-gheorghe', 'sibiu', 'slatina', 'slobozia', 'suceava', 'targoviste',
          'targu-jiu', 'targu-mures', 'timisoara', 'tulcea', 'vaslui', 'zalau']);
    }
    // „comune” = București; „oras_galati” etc. = prețurile aprobate din fiecare oraș
    match /preturi/{doc} {
      allow read: if true;
      allow write: if (isAdmin() || isEditor()) && (doc == 'comune' || doc.matches('^oras_[a-z-]+$'));
    }
    match /propuneri/{id} {
      allow get: if true;
      allow list, delete: if isAdmin();
      allow create, update: if id.size() <= 120
        && validProposal(request.resource.data);
    }
    // Rețetele scrise de oameni: le trimite oricine, le vede și le aprobă adminul
    match /retete_trimise/{id} {
      allow get: if true;
      allow list, delete: if isAdmin();
      allow create, update: if id.size() <= 120
        && request.resource.data.keys().hasOnly(['titlu', 'reteta', 'at'])
        && request.resource.data.keys().hasAll(['titlu', 'reteta', 'at'])
        && request.resource.data.titlu is string && request.resource.data.titlu.size() <= 80
        && request.resource.data.reteta is string && request.resource.data.reteta.size() <= 4000
        && request.resource.data.at is timestamp;
    }
    match /retete/aprobate {
      allow read: if true;
      allow write: if isAdmin();
    }
    // Mesajele din „Contact / Feedback”: le trimite oricine, le vede doar adminul
    match /feedbackMessages/{id} {
      allow read, delete: if isAdmin();
      allow update: if isAdmin()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['read'])
        && request.resource.data.read is bool;
      allow create: if id.size() <= 64
        && request.resource.data.keys().hasOnly(['message', 'contact', 'createdAt', 'read', 'appState'])
        && request.resource.data.keys().hasAll(['message', 'createdAt', 'read'])
        && request.resource.data.message is string
        && request.resource.data.message.size() >= 5
        && request.resource.data.message.size() <= 1000
        && (!('contact' in request.resource.data)
          || (request.resource.data.contact is string && request.resource.data.contact.size() <= 100))
        && (!('appState' in request.resource.data)
          || (request.resource.data.appState is string && request.resource.data.appState.size() <= 120))
        && request.resource.data.createdAt is timestamp
        && request.resource.data.read == false;
    }
    // Statistici anonime (doar +1)
    function campStat(c) {
      return request.resource.data.get(c, 0) == resource.data.get(c, 0)
        || request.resource.data.get(c, 0) == resource.data.get(c, 0) + 1;
    }
    function doarStat(d) {
      return d.keys().hasOnly(['telefoane','noi',
        'h00','h01','h02','h03','h04','h05','h06','h07',
        'h08','h09','h10','h11','h12','h13','h14','h15',
        'h16','h17','h18','h19','h20','h21','h22','h23']);
    }
    match /statistici/{zi} {
      allow read: if isAdmin();
      allow create: if zi.matches('^(20[0-9]{2}-[0-9]{2}-[0-9]{2}|total)$')
        && doarStat(request.resource.data)
        && request.resource.data.size() <= 3
        && request.resource.data.values().hasOnly([1]);
      allow update: if doarStat(request.resource.data)
        && request.resource.data.diff(resource.data).affectedKeys().size() <= 3
        && campStat('telefoane') && campStat('noi')
        && campStat('h00') && campStat('h01') && campStat('h02') && campStat('h03')
        && campStat('h04') && campStat('h05') && campStat('h06') && campStat('h07')
        && campStat('h08') && campStat('h09') && campStat('h10') && campStat('h11')
        && campStat('h12') && campStat('h13') && campStat('h14') && campStat('h15')
        && campStat('h16') && campStat('h17') && campStat('h18') && campStat('h19')
        && campStat('h20') && campStat('h21') && campStat('h22') && campStat('h23');
    }
    // Câte planuri se calculează (tot anonim, doar +1), separat de statisticile de mai sus
    match /statistici_planuri/{zi} {
      allow read: if isAdmin();
      allow create: if zi.matches('^(20[0-9]{2}-[0-9]{2}-[0-9]{2}|total)$')
        && request.resource.data.keys().hasOnly(['planuri', 'cuPlan'])
        && request.resource.data.values().hasOnly([1]);
      allow update: if request.resource.data.keys().hasOnly(['planuri', 'cuPlan'])
        && campStat('planuri') && campStat('cuPlan');
    }
  }
}
```

`UID_CONT_ADMIN` și `UID_CONT_EDITOR` se înlocuiesc cu UID-urile celor două conturi din Authentication → Users. Dacă adaugi un magazin în `date.json`, adaugă-l și în lista din reguli (`p.store in [...]`), altfel propunerile pentru el sunt refuzate. La fel pentru orașe: lista `CITIES` din `app.js` și cea din reguli (`p.city in [...]`) trebuie să fie aceleași.

**Parolă uitată:** e-mailul de resetare nu poate ajunge la adresele `@example.com`. În Authentication → Users șterge contul, adaugă-l din nou cu aceeași adresă și altă parolă, apoi pune noul UID în reguli și apasă Publish.

## Reguli pentru orice modificare făcută cu AI
1. Păstrează separarea clară: datele de bază stau în `date.json`, prețurile actualizate din aplicație în Firebase, logica în `app.js`, interfața în `index.html`.
2. Totul rămâne gratuit, fără abonamente. Serviciile externe sunt Firebase (planul gratuit), pentru prețurile comune și statisticile anonime, și reCAPTCHA, pentru App Check; aplicația merge și fără internet.
3. Folosește doar căi relative (`./`) în cod, `manifest.json` și `sw.js` pentru compatibilitate cu GitHub Pages.
4. Când modifici codul sau datele, actualizează numărul versiunii de cache din `sw.js`.
5. Pentru modificări mici, arată exact unde și ce se schimbă; fișiere complete doar la cerere sau când e cu adevărat necesar și sigur.
6. Lucrează doar pe conținutul real (Raw) al fișierelor; nu presupune și nu completa cod din memorie.
7. Nu reformata și nu comprima `date.json` fără acord.
8. Nu scoate și nu modifica funcționalități existente fără acord (categorii pliabile, carusele, ingredientele de bază presupuse în casă).
9. Parolele (de editare și de admin) nu se scriu niciodată în cod sau pe GitHub.
