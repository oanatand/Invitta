# Raportul RSVP: decizii

Deciziile de produs și tehnice luate pentru raportul RSVP al organizatorului (branch `feature/rsvp-report`, decembrie 2026). Sunt scrise pentru cine lucrează mai departe pe raport: ce regulă se aplică, unde stă în cod și ce a rămas intenționat pe dinafară.

Toate cifrele (dashboard, `/stats`, Excel, PDF) vin dintr-un singur serviciu de calcul, `server-app/src/lib/report/compute.ts`. O regulă nouă se schimbă acolo, nu în interfață sau în export.

## 1. Definiții și formule

| Indicator | Formulă |
|---|---|
| Total invitați | numărul de invitați titulari (rânduri `guest_groups` ale evenimentului) |
| Invitații trimise | **faza 1: egal cu Răspunsuri primite** (vezi mai jos) |
| Răspunsuri primite | Da + Nu |
| Răspunsuri „Da” | grupurile cu status `confirmat` |
| Participanți reali | suma `people` pentru grupurile `confirmat`; fără limită de însoțitori |
| Rata de răspuns | Răspunsuri primite / Invitații trimise, în procente cu o zecimală; 0% când numitorul e 0 |

**Statusuri.** `confirmat` → „Da”, `refuzat` → „Nu”, `asteptare` → „Fără răspuns”. Procentele din donut se raportează la Total invitați.

**Invitații trimise.** Linkul invitației se trimite deocamdată manual și aplicația nu știe cui a fost trimis. De aceea, în faza 1, „trimise” = „răspunsuri primite”, iar rata de răspuns e 100% cât timp există răspunsuri. Sursa e înlocuibilă: `computeReport(rows, sent)` primește un `SentSource`, iar implicit se folosește `sentFromResponses`. Nu există încă un câmp `invitedAt` și nici un buton „marchează ca trimis” (vezi secțiunea 8).

**Meniuri.**
- Sunt mereu 4 bare, chiar și cu 0: Standard, Vegetarian, Vegan, **Fără meniu**.
- Se numără doar grupurile „Da”. Porțiile = `people`, pentru că meniul grupului se aplică tuturor membrilor; excepțiile apar în mențiunile speciale.
- „Fără meniu” = grupuri confirmate fără meniu ales.
- Suma celor 4 bare = Participanți reali. Regula e aceeași în dashboard, în foaia Excel „Sumar” și în PDF.

**Pâlnia.** Ordinea etapelor e Total invitați → Invitații trimise → Răspunsuri primite → Răspunsuri „Da” → Participanți reali. Ultima etapă poate depăși penultima, din cauza însoțitorilor.

**Tabelul de invitați.**

| Coloană | Regulă |
|---|---|
| Nume | numele grupului |
| Status RSVP | Da / Nu / Fără răspuns |
| Meniu ales | „—” când lipsește |
| +1 / Nr. participanți | `people` doar pentru „Da”; „—” pentru „Nu” și „Fără răspuns” |
| Mențiuni speciale | câmpul `message`, afișat integral, cu rândurile noi păstrate; „—” când e gol sau doar spații |

**Numele evenimentului.** Exemplu: „Ioana & Andrei · 12 iunie 2027”.
- Prenumele mirilor, iar dacă lipsesc, textul din antetul invitației.
- Data e formatată în română. Dacă lipsește, se folosește eticheta liberă a datei.
- Fără niciuna dintre ele: „Eveniment fără nume”.
- Codul: `lib/report/event-name.ts`.

## 2. Acces și comportamentul paginii

- **Pagina:** `/dashboard/raport`, cu link „Raport” în navigație.
- **Endpoint-uri:**
  - `GET /api/invitations/:id/report`
  - `GET /api/invitations/:id/report/export`
  - `GET /api/reports/events`
- **Autorizare,** verificată pe backend:
  - 401 pentru neautentificat;
  - 404 pentru evenimentul altcuiva sau un id invalid (același răspuns ca restul API-ului pentru resurse străine);
  - 422 pentru parametri necunoscuți.
- **Selectorul de eveniment** există și când organizatorul are un singur eveniment. Selectorul e sincronizat cu invitația activă din dashboard (`setActiveInvitation`), deci Raport, RSVP și Mese arată mereu același eveniment.
- **Reîmprospătare:** raportul se actualizează singur la 10 s și când fereastra redevine activă, ca statisticile și lista RSVP. Filtrele active se păstrează.
- **Invitație neplătită:** apare doar banner-ul general din layout. Raportul nu mai are un mesaj de plată propriu și arată starea obișnuită, de obicei goală, pentru că invitații nu pot răspunde până la plată.
- **Cardurile de pe pagina Acasă:** Participanți reali, Răspunsuri „Nu”, Total invitați. Pagina „Invitațiile mele” afișează „N confirmări” din Răspunsuri „Da”.

## 3. Filtre

Codul este în `lib/report/filters.ts`. Filtrele vin ca query params și sunt aceleași în raport și în export:

```
?q=rad&guest=<id>&guest=<id>&status=da&menu=vegan&menu=fara_meniu&mentions=1&plusOne=1
```

| Filtru | Regulă |
|---|---|
| Nume (`q`) | căutare parțială, ignoră majusculele, diacriticele și spațiile de la capete |
| Invitați (`guest`) | selecție multiplă din lista tuturor invitaților evenimentului |
| Participare (`status`) | Vine / Nu vine / Fără răspuns |
| Tip meniu (`menu`) | Standard / Vegetarian / Vegan / Fără meniu. „Fără meniu” înseamnă *orice* rând fără meniu, inclusiv refuzuri și cei fără răspuns |
| Cu mențiuni speciale (`mentions`) | doar rândurile cu mențiuni nevide |
| Vine cu +1 (`plusOne`) | doar status `confirmat` **și** `people > 1` |

- **Combinare:** valorile din același filtru se combină cu SAU, iar filtre diferite se combină cu ȘI.
- **Toate cifrele** (KPI, grafice, tabel) se recalculează pe rândurile filtrate.
- **Fără rezultate:** apare „Niciun rezultat”, cu buton de resetare.
- **„Resetează filtrele”** golește și câmpul de căutare.
- **La schimbarea evenimentului,** filtrele se resetează.

## 4. Potrivirea răspunsurilor RSVP publice

Codul este în `lib/rsvp.ts`, funcția `recordPublicRsvp`. Formularul public și API-ul public nu s-au schimbat.

- **Potrivire:** un răspuns se potrivește cu un invitat existent doar dacă numele corespunde **exact unui singur** grup în așteptare (`asteptare`). Comparația ignoră majusculele, diacriticele și spațiile de la capete.
- **Cu potrivire:** se actualizează statusul, `people`, meniul și mențiunile, iar numele grupului rămâne cel introdus de organizator. Membrii grupului se ajustează după numărul de persoane:
  - când vin mai puțini, membrii de la coadă și locurile lor la mese se șterg;
  - când vin mai mulți, se adaugă membri numiți „Nume +1”, „Nume +2” și așa mai departe.
- **Fără potrivire sau cu mai multe potriviri:** se creează un rând nou, ca înainte.
- **Pe o invitație neplătită,** endpoint-ul public de RSVP răspunde 404.
- **Emailul către miri** (venit din `main`) se trimite după răspuns, cu răspunsul înregistrat, inclusiv la o actualizare. O eroare de email nu blochează răspunsul.

## 5. Export Excel și PDF

**Endpoint:**

```
GET /api/invitations/:id/report/export?format=xlsx|pdf&scope=filtered|all&<filtre>
```

- Autorizarea e aceeași ca la raport. Pornește de la aceleași rânduri și aceleași filtre, prin același `computeReport`, deci cifrele sunt identice cu dashboardul.
- `scope=all` („Toate datele”) ignoră filtrele trimise. `scope=filtered` fără niciun filtru activ e tratat ca „Toate datele”.
- **Numele fișierului:** `Raport RSVP - Ioana & Andrei - 12 iunie 2027 - 2026-12-08.xlsx`.
  - Data exportului e ziua din București.
  - Diacriticele se păstrează (`filename*` UTF-8, cu variantă ASCII de rezervă).
  - Caracterele interzise de Windows se elimină.

**Excel** (exceljs, `lib/report/export/xlsx.ts`):
- Foaia **„Invitați”** are coloanele și regulile tabelului din secțiunea 1. Nr. participanți e număr pentru „Da”, ca să poată fi adunat. Antetul rămâne fix la scroll.
- Foaia **„Sumar”** conține:
  - eveniment, data generării, „Toate datele” / „Datele filtrate” și, la export filtrat, filtrele aplicate, cu etichetele din pagina Raport;
  - cele 5 KPI-uri și rata de răspuns („100%” sau „66,7%”, ca în dashboard);
  - cele 4 meniuri, inclusiv cele cu 0, plus „Total porții (= Participanți reali)”.

**PDF** (@react-pdf/renderer, `lib/report/export/pdf.tsx`), A4 portret:
- Pagina 1 are:
  - antetul cu numele evenimentului, data și ora generării (ora României) și filtrele aplicate;
  - cardurile KPI;
  - pâlnia, donutul RSVP, cele 4 bare de meniu și progresul ratei de răspuns.
- Tabelul de invitați începe pe o pagină nouă. Titlul și antetul tabelului se repetă pe fiecare pagină, iar un rând nu se rupe niciodată între pagini. Subsolul arată „Pagina X din Y”.
- **Font:** Manrope (TTF static, licență SIL OFL, în `server-app/assets/fonts/`). Am verificat că acoperă ș ț ă î â, Ș Ț Ă Î Â și variantele cu sedilă, deci nu a fost nevoie de Noto Sans.
- **Ligaturile sunt dezactivate:** altfel „fi” devine un singur glif, iar textul copiat sau căutat apare greșit („confrmați”).

**Interfață** (`components/report/ReportExport.tsx`):
- Butoanele „Export Excel” și „Export PDF” deschid fiecare alegerea între „Datele filtrate” (cu numărul de invitați; dezactivat când nu e niciun filtru activ) și „Toate datele”.
- Cât se generează fișierul, butonul arată „Se generează...” și ambele butoane sunt dezactivate.
- Dacă exportul eșuează, apare un mesaj clar, iar exportul se poate reîncerca.
- Pe mobil, butoanele au cel puțin 44 px înălțime.

## 6. Culori

Graficele folosesc o paletă validată pentru contrast și pentru daltonism:

| Element | Culoare |
|---|---|
| „Da” și toate barele | albastru `#2a78d6` |
| „Nu” | portocaliu `#eb6834` |
| „Fără răspuns” | aqua `#1baf7a` |
| Pista barei de progres | `#cde2fb` |

Tonurile brandului (taupe, champagne, noir) s-au văzut gri și au picat testul de separare, așa că rămân doar pe text și elemente de interfață. Fiecare segment are și etichetă text. Aceleași culori se folosesc în dashboard și în PDF: `server-admin/src/components/report/palette.ts` și constantele din `pdf.tsx`.

## 7. Teste

- **Vitest + PGlite** (Postgres în memorie, cu migrările reale), în `server-app/tests/`.
- **Rulare:** `pnpm test` din rădăcina monorepo-ului.
- **Ce acoperă:**
  - formulele și cazurile-limită (numitor 0, listă goală, suma meniurilor);
  - filtrele;
  - numele evenimentului;
  - accesul (401 / 404 / 422);
  - potrivirea RSVP;
  - exportul: structura Excel, filtrat față de complet (egal cu raportul), generarea PDF și paginarea pentru un tabel lung, numele fișierului.
- Verificarea în browser (desktop și mobil) s-a făcut manual, cu Chrome headless, pe o bază locală de test, nu pe date reale.

## 8. Amânat sau scos din scop

- **Email cu raportul, manual și programat (EPIC 5).** E scos din scop. Nu s-au creat tabelele `report_recipients` / `report_schedules`, nici cron și nici integrarea Resend. Se poate relua pornind de la exportul existent: fișierele Excel și PDF se pot atașa.
- **Teste automate de interfață.** Nu s-au adăugat @testing-library sau jsdom. Logica e testată pe backend, iar interfața a fost verificată în browser.
- **Trimiterea automată a linkului de invitație și urmărirea trimiterilor.** Nu există `invitedAt` și nici buton „marchează ca trimis”. Până atunci, „Invitații trimise” = „Răspunsuri primite”. Când va exista o sursă reală, se înlocuiește `SentSource` din `compute.ts`; restul raportului și exportul se adaptează automat.
- **Erorile de lint din codul venit din `main`** (de exemplu `dashboard/invitatie/page.tsx`) nu au fost reparate pe acest branch, intenționat.
