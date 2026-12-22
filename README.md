# App-buget-mancare

# Aplicație locală de cumpărături și rețete (PWA)

Aplicație web care rulează local pe iPhone (inclusiv fără internet), găzduită gratuit pe GitHub Pages.

## Ce face aplicația
- Primește bugetul în lei, magazinul ales, tipurile de bucătărie preferate (ex. mediteranean, asiatic, românesc), alimentele de evitat și prioritatea nutrițională (mai multe proteine, mai multe fibre sau echilibrat).
- Propune rețete care se potrivesc filtrelor și încap în buget, încercând să refolosească ingredientele comune.
- Afișează lista de cumpărături comasată și costul total estimat în lei.

## Arhitectura (cum circulă informația)

    1. EMIȚĂTOR (Formularul din index.html)
       Utilizatorul alege bugetul, magazinul, bucătăriile,
       excluderile și prioritatea nutrițională.
                  │
                  ▼ (trimite cererea)
    2. MOTOR DE CALCUL / INTEROGARE (app.js)
       Elimină ce e de evitat, sortează după proteine/fibre,
       combină rețetele și calculează încadrarea în buget.
                  │ ▲
       (citește)  ▼ │ (întoarce datele)
    3. DEPOZIT DE DATE (Local pe telefon)
       date.json (magazine, ingrediente, prețuri, rețete)
       + localStorage (preferințele salvate ale utilizatorului)
                  │
                  ▼ (trimite rezultatul)
    4. RECEPTOR (Zona de rezultate din index.html)
       Afișează rețetele alese, lista de cumpărături
       grupată și suma totală estimată în lei.

## Fișierele proiectului
- `README.md` — această schiță și regulile aplicației.
- `index.html` — structura ecranului și aspectul vizual (CSS inclus): Emițătorul + Receptorul.
- `app.js` — logica aplicației: conectează formularul, Motorul de calcul, datele și afișarea.
- `date.json` — baza de date editabilă manual:
  - **magazine:** identificator și nume
  - **ingrediente:** nume, unitate/cantitate standard, preț estimativ per magazin, proteine, fibre, etichete de excludere (alergeni/tip produs)
  - **rețete:** nume, tip de bucătărie, timp de gătire, ingrediente cu gramaje, pași scurți
- `manifest.json` — numele, culorile și setările pentru instalarea ca aplicație pe ecranul principal.
- `sw.js` — păstrează o copie a fișierelor în telefon pentru funcționare offline (Service Worker).
- `icon-192.png` / `icon-512.png` — iconițele aplicației (se adaugă la final).

## Ce păstrăm pentru versiuni viitoare (în creion)
- Bifarea produselor deja cumpărate sau existente în frigider.
- Comparație de preț între două magazine.
- Actualizare rapidă a prețurilor direct din aplicație.
- Import/export pentru lista de cumpărături (ex. trimitere prin mesaj).

## Reguli pentru orice modificare făcută cu AI
1. Păstrează separarea clară: datele stau în `date.json`, logica în `app.js`, interfața în `index.html`.
2. Totul rămâne 100% local și gratuit (fără server extern, fără chei API, fără abonamente).
3. Folosește doar căi relative (`./`) în cod, `manifest.json` și `sw.js` pentru compatibilitate cu GitHub Pages.
4. Când modifici codul, actualizează numărul versiunii de cache din `sw.js`.
5. Întoarce mereu fișierul complet modificat (nu doar fragmente), ca să poată fi copiat ușor de pe telefon.
