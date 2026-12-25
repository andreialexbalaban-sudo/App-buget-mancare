# App-buget-mancare

# Chibzuit — aplicație locală de cumpărături și rețete (PWA)

Aplicație web care rulează pe iPhone (inclusiv fără internet), găzduită gratuit pe GitHub Pages. Prețurile actualizate din aplicație sunt comune tuturor, printr-o bază de date Firebase.

## Ce face aplicația
- Primește bugetul în lei, numărul de persoane, zile și mese pe zi, magazinele alese, tipurile de bucătărie preferate (ex. mediteranean, asiatic, românesc), alimentele de evitat și prioritatea nutrițională (mai multe proteine, mai multe fibre sau echilibrat).
- Propune rețete care se potrivesc filtrelor și încap în buget, încercând să refolosească ingredientele comune.
- Afișează lista de cumpărături comasată, pe magazine și categorii pliabile, cu buton de copiere, și costul total estimat în lei.
- Permite, cu parolă, actualizarea prețului și a gramajului direct din listă (sau vânzare la kg), separat pentru fiecare magazin.
- Permite bifarea produselor puse în coș (rămân tăiate și după închiderea aplicației) și marcarea celor pe care le ai deja în casă (ies din total și nu se numără în buget la planurile următoare).
- Permite schimbarea unei singure mese („Schimbă rețeta”) cu altă rețetă de același tip, din aceleași bucătării și excluderi, care încape în buget; lista și totalul se refac pe loc, iar „Revino la inițială” o aduce înapoi. „Calculează planul” pornește de la zero.
- Arată pe fiecare rețetă kcal, proteine și fibre estimate de persoană, plus media pe zi pentru mesele din plan.
- Butonul „i” de lângă „Rămas din buget” explică suma rămasă: de la 20 lei în sus apare „Buget liber” (gustări, pofte, mici diferențe de preț la raft); sub 20 lei, sau dacă planul nu acoperă toate mesele, apare doar nota că pot exista diferențe de preț la raft.

## Arhitectura (cum circulă informația)

    1. EMIȚĂTOR (Formularul din index.html)
       Utilizatorul alege bugetul, persoanele, zilele, magazinele,
       bucătăriile, excluderile și prioritatea nutrițională.
                  │
                  ▼ (trimite cererea)
    2. MOTOR DE CALCUL / INTEROGARE (app.js)
       Elimină ce e de evitat, sortează după proteine/fibre,
       combină rețetele și calculează încadrarea în buget.
                  │ ▲
       (citește)  ▼ │ (întoarce datele)
    3. DEPOZIT DE DATE
       date.json (magazine, ingrediente, prețuri de bază, rețete)
       + Firebase (prețurile și gramajele actualizate, comune)
       + localStorage pe telefon (preferințele, o copie a
         prețurilor comune, sesiunea de editare, bifele,
         produsele din casă și lista curentă)
                  │
                  ▼ (trimite rezultatul)
    4. RECEPTOR (Zona de rezultate din index.html)
       Afișează rețetele alese, lista de cumpărături
       grupată și suma totală estimată în lei.
                  │
                  ▼ (apăsare pe un preț + parolă)
    5. EDITARE PREȚ (fereastra din index.html + app.js)
       Firebase Authentication verifică parola, iar prețul
       nou se salvează în Firebase și îl văd toți.

## Fișierele proiectului
- `README.md` — această schiță și regulile aplicației.
- `index.html` — structura ecranului și aspectul vizual (CSS inclus): Emițătorul, Receptorul, fereastra de editare a prețurilor și ecranul de deschidere.
- `app.js` — logica aplicației: conectează formularul, Motorul de calcul, datele, prețurile comune și afișarea.
- `date.json` — baza de date editabilă manual:
  - **magazine:** identificator și nume
  - **ingrediente:** nume, unitate/cantitate standard, preț estimativ de bază per magazin, kcal, proteine, fibre, etichete de excludere (alergeni/tip produs). `kcal`, `protein` și `fiber` sunt per 100 g sau 100 ml (la `buc`, per bucată); `kcal` e aproximativ, pentru produsul crud sau uscat (carnea cu os include osul, la conserve se numără doar partea scursă). Dacă lipsește `kcal` la un ingredient, rețeta nu afișează kcal.
  - **rețete:** nume, tip de bucătărie, timp de gătire, ingrediente cu gramaje, pași scurți
- `manifest.json` — numele, culorile și setările pentru instalarea ca aplicație pe ecranul principal.
- `sw.js` — păstrează o copie a fișierelor în telefon pentru funcționare offline (Service Worker).
- `icon-192.png` / `icon-512.png` — iconițele aplicației (ecranul principal și fila din browser).

## Ce păstrăm pentru versiuni viitoare (în creion)
- Comparație de preț între două magazine.
- Import/export pentru lista de cumpărături (ex. trimitere prin mesaj).

## Prețurile comune (Firebase)
- Proiect Firebase: `cos-retete`. Prețurile stau în Firestore, în documentul `preturi/comune`.
- Editează doar contul `editor@example.com`.
- `date.json` are prioritate: dacă schimbi acolo prețul unui produs într-un magazin sau gramajul lui, editarea veche din aplicație nu se mai aplică.
- `apiKey` din `app.js` e publică prin design; protecția vine din parolă (folosește una lungă) și din regulile de mai jos.
- Dacă serverul nu răspunde sau se atinge limita zilnică gratuită (50.000 de citiri), aplicația folosește ultimele prețuri salvate pe telefon.

Regulile bazei de date (Firestore → Rules → Publish):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /preturi/comune {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.uid == 'UID_CONT_EDITOR';
    }
  }
}
```

`UID_CONT_EDITOR` se înlocuiește cu UID-ul din Authentication → Users.

**Parolă uitată:** e-mailul de resetare nu poate ajunge la `editor@example.com`. În Authentication → Users șterge contul, adaugă-l din nou cu aceeași adresă și altă parolă, apoi pune noul UID în reguli și apasă Publish.

## Reguli pentru orice modificare făcută cu AI
1. Păstrează separarea clară: datele de bază stau în `date.json`, prețurile actualizate din aplicație în Firebase, logica în `app.js`, interfața în `index.html`.
2. Totul rămâne gratuit, fără abonamente. Singurul serviciu extern este Firebase (planul gratuit), doar pentru prețurile comune; aplicația merge și fără internet.
3. Folosește doar căi relative (`./`) în cod, `manifest.json` și `sw.js` pentru compatibilitate cu GitHub Pages.
4. Când modifici codul sau datele, actualizează numărul versiunii de cache din `sw.js`.
5. Pentru modificări mici, arată exact unde și ce se schimbă; fișiere complete doar la cerere sau când e cu adevărat necesar și sigur.
6. Lucrează doar pe conținutul real (Raw) al fișierelor; nu presupune și nu completa cod din memorie.
7. Nu reformata și nu comprima `date.json` fără acord.
8. Nu scoate și nu modifica funcționalități existente fără acord (categorii pliabile, carusele, ingredientele de bază presupuse în casă).
9. Parola de editare nu se scrie niciodată în cod sau pe GitHub.
