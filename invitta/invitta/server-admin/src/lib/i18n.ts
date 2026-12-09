// Whole-site Romanian → English translation applied to rendered text.
// Components keep Romanian source copy; when English is active, a DOM
// observer swaps matching text nodes and attributes, and restores them on RO.

export type Lang = "ro" | "en";
export const LANG_KEY = "invitta-lang";
export const LANG_EVENT = "invitta-lang-change";

const DICT: Record<string, string> = {
  "Linie fină": "Fine line", "Colorate": "Coloured", "Șampanie": "Champagne", "Foto": "Photo", "Inimă": "Heart", "(colorat)": "(coloured)",
  "Încarcă iconița ta": "Upload your own icon", "Alege o iconiță": "Choose an icon", "Iconița ta": "Your icon",
  "Apasă pe o ilustrație ca s-o folosești, sau încarcă iconița ta.": "Tap an illustration to use it, or upload your own icon.",
  "+ Încarcă iconița ta (PNG cu fundal transparent merge cel mai bine)": "+ Upload your own icon (a PNG with a transparent background works best)",
  "Alege o poză (PNG, JPG sau SVG).": "Choose a picture (PNG, JPG or SVG).",
  "Iconițele din linia de timp": "Timeline icons", "Alege ilustrația de lângă fiecare eveniment.": "Choose the illustration next to each event.",
  "Buchet": "Bouquet", "Biserică": "Church", "Cărți": "Books",
  "Aspectul secțiunii „Detaliile evenimentului”": "Layout of the “Event details” section",
  "Alege cum se arată cununia civilă, cununia religioasă și petrecerea în invitație.": "Choose how the civil ceremony, the religious ceremony and the party look in the invitation.",
  "Una sub alta": "One under another", "Pe orizontală": "Side by side", "Linie de timp": "Timeline",
  "Cum este acum: fiecare pe centru, cu fundalul lui propriu.": "As it is now: each one centred, with its own background.",
  "Una după alta, în rând. Pe telefon se derulează lateral.": "One after another, in a row. On a phone it scrolls sideways.",
  "Cu linie în mijloc, text pe o parte și o ilustrație pe cealaltă.": "With a line in the middle, text on one side and an illustration on the other.",
  "La acest aspect cele trei evenimente formează un singur bloc, cu fundalul primei secțiuni din grup. Harta încorporată se arată doar la „Una sub alta\" și „Pe orizontală\"; la linia de timp rămâne linkul „Vezi hartă\".": "With this layout the events form one block, with the background of the first section in the group. The embedded map only shows in “One under another” and “Side by side”; the timeline keeps the “View map” link.",
  "Arată parola": "Show password", "Ascunde parola": "Hide password",
  "Linkurile de pe YouTube, Spotify, SoundCloud sau Google Drive nu pot fi folosite ca muzică de fundal: ele deschid o pagină, nu un fișier audio. Încarcă un fișier MP3 sau M4A (cu butonul de mai sus) sau lipește un link care se termină în .mp3.": "YouTube, Spotify, SoundCloud or Google Drive links cannot be used as background music: they open a page, not an audio file. Upload an MP3 or M4A file (with the button above) or paste a link ending in .mp3.",
  "Melodia nu se poate reda. Folosește un fișier MP3 sau M4A încărcat de aici, sau un link direct către fișierul audio (care se termină în .mp3).": "The song cannot be played. Use an MP3 or M4A file uploaded here, or a direct link to the audio file (ending in .mp3).",
  "Se verifică melodia…": "Checking the song…", "✓ Melodia se poate reda.": "✓ The song can be played.", "Melodia nu poate fi redată": "The song cannot be played",
  "Melodia nu se poate reda. Folosește un fișier MP3 sau M4A încărcat de aici, sau un link direct către fișierul audio (care se termină în .mp3). Linkurile de pe YouTube, Spotify sau Google Drive nu funcționează.": "The song cannot be played. Use an MP3 or M4A file uploaded here, or a direct link to the audio file (ending in .mp3). YouTube, Spotify or Google Drive links do not work.",
  "Arată harta în invitație, în loc de butonul „Vezi hartă”": "Show the map in the invitation instead of the “View map” button",
  "Deschide în Google Maps": "Open in Google Maps",
  "Programul evenimentului": "Event schedule", "Ce se întâmplă": "What happens", "ex: Primire invitați, moment harpă": "e.g. Guest welcome, harp performance",
  "Ora și ce se întâmplă, una sub alta. Se pornește singură când adaugi momente și o poți ascunde din tab-ul Secțiuni.": "The time and what happens, one under another. It switches on by itself when you add moments, and you can hide it from the Sections tab.",
  "Dress code și cazare": "Dress code and lodging",
  "Trage secțiunile (sau folosește săgețile) ca să le pui în ordinea dorită și pornește sau ascunde-le. Fundalul fiecărei secțiuni se schimbă din cardul ei.": "Drag the sections (or use the arrows) into the order you want and switch them on or off. Each section's background is changed from its own card.",
  "Se pornește singură când adaugi poze și o poți ascunde din tab-ul Secțiuni.": "It switches on by itself when you add photos, and you can hide it from the Sections tab.",

  "Schimbă fundalul": "Change background", "Fundal secțiune": "Section background", "Imagine aleasă": "Picture selected", "Culoare aleasă": "Colour selected", "Fundalul modelului": "The design background",
  "Alege o imagine": "Choose a picture", "Apasă pe o poză ca să o folosești. Poți oricând să încarci propria poză.": "Tap a picture to use it. You can always upload your own.",
  "Aleasă": "Selected",
  "Închide galeria": "Close gallery", "Înapoi la galerie": "Back to the gallery",
  "Mulțumirea rămâne mereu ultima": "The thank-you always stays last", "Trage pentru a muta secțiunea": "Drag to move the section",
  "🖼  Imagine": "🖼  Image",
  "Imaginea primei pagini": "Cover image", "Imagine de fundal pentru această secțiune": "Background image for this section",
  "Atinge ecranul pentru muzică": "Tap the screen for music",
  "Prima pagină · numele mirilor": "Cover · the couple's names", "Data și numărătoarea inversă": "Date and countdown",
  "Detalii eveniment (dress code, cazare)": "Event details (dress code, lodging)",
  "Momentele noastre": "Our moments", "Citat": "Quote", "Poze cu noi": "Photos of us", "Textul citatului": "Quote text", "Autorul": "Author",
  "Se pornește din tab-ul Secțiuni (Citat). Apare sub „Povestea noastră”, înainte de pozele cu noi.": "Switch it on in the Sections tab (Quote). It appears under “Our story”, before the photos.",
  "Secțiune opțională: pornește-o din tab-ul Secțiuni (Poze cu noi).": "Optional section: switch it on in the Sections tab (Photos of you).",
  "+ Adaugă alte poze": "+ Add more photos", "Se pregătesc pozele…": "Preparing the pictures…",
  "Nu am putut citi una dintre poze. Încearcă fișiere JPG sau PNG.": "Could not read one of the pictures. Try JPG or PNG files.",
  "Deschide poza": "Open picture", "Mută la stânga": "Move left", "Mută la dreapta": "Move right", "Șterge poza": "Delete picture",
  "Poza anterioară": "Previous picture", "Poza următoare": "Next picture",
  "Zi": "Day",
  "Se pregătește poza…": "Preparing the picture…",
  "Nu am putut citi poza. Încearcă un fișier JPG sau PNG.": "Could not read the picture. Try a JPG or PNG file.",
  "Culoare de fundal": "Background colour", "Imagine de fundal": "Background image", "Altă culoare": "Other colour", "Culoarea modelului": "Design colour",
  "Culoarea textului se adaptează singură, ca să rămână lizibil.": "The text colour adapts on its own so it stays readable.",
  "Se aplică la toate invitațiile. Invitatul o pornește din butonul rotund din colț.": "Applies to every invitation. Guests start it from the round button in the corner.",
  "Alege altă melodie": "Choose another song", "Alege un fișier audio (MP3, M4A, WAV).": "Choose an audio file (MP3, M4A, WAV).",
  "Fișierul are peste 2 MB. Scurtează melodia sau lipește un link către ea.": "The file is over 2 MB. Shorten the song or paste a link to it.",
  "Nu am putut citi fișierul.": "Could not read the file.",
  "MP3, M4A sau WAV, până la 2 MB. Pentru melodii mai lungi, lipește mai jos un link direct către fișierul audio.": "MP3, M4A or WAV, up to 2 MB. For longer songs, paste a direct link to the audio file below.",
  "Sau link către fișier audio": "Or a link to an audio file", "Melodie încărcată": "Uploaded song", "Melodie din link": "Song from link",
  "Oprește muzica": "Pause music", "Pornește muzica": "Play music",
  "Plata a fost confirmată. Invitația ta este activă: poți trimite linkul invitaților, iar factura e în „Facturile mele”.": "Payment confirmed. Your invitation is live: you can send the link to your guests, and your invoice is in “My invoices”.",
  "Caută locul pe Google Maps": "Search the place on Google Maps", "Nu am găsit niciun loc.": "No place found.",
  "Verifică în Google Maps ↗": "Check on Google Maps ↗",
  "Ultimul pas": "Last step", "Activează invitația": "Activate your invitation",
  "Alege pachetul. După plată, linkul pentru invitați și confirmările RSVP se activează, iar factura ta apare în „Facturile mele”.": "Choose your package. After payment, the guest link and RSVP confirmations go live, and your invoice appears in “My invoices”.",
  "Total de plată": "Total to pay", "Se procesează…": "Processing…", "Alege mai întâi un model.": "Choose a design first.", "Vezi modelele": "See the designs",
  "Mod demonstrativ: plata este simulată și nu se percepe nicio sumă. Factura se emite la fel ca la o plată reală.": "Demo mode: the payment is simulated and nothing is charged. The invoice is issued just like for a real payment.",
  "Plătesc mai târziu, continui editarea": "I will pay later, keep editing",
  "Plata a fost confirmată. Invitația ta este activă, iar factura este mai jos.": "Payment confirmed. Your invitation is live and your invoice is below.",
  "Vezi factura": "View invoice", "← Facturile mele": "← My invoices",
  "Invitații digitale de nuntă": "Digital wedding invitations", "Factură": "Invoice", "Facturat către": "Billed to", "Sumă": "Amount",
  "Total plătit": "Total paid",
  "Plată confirmată. Document generat în mod demonstrativ: plata a fost simulată, iar datele fiscale ale vânzătorului (denumire, CUI, TVA) se completează la conectarea unui procesator de plăți real.": "Payment confirmed. Demo document: the payment was simulated, and the seller tax details (name, tax ID, VAT) are filled in when a real payment processor is connected.",
  "Invitația ta nu este activă încă: linkul pentru invitați și RSVP se deschid după plată.": "Your invitation is not active yet: the guest link and RSVP open after payment.",
  "Plătește acum": "Pay now", "Mergi la plată": "Go to payment",
  "Linkul pentru invitați și confirmările RSVP se activează după plată. Poți continua să editezi invitația oricând.": "The guest link and RSVP confirmations activate after payment. You can keep editing your invitation at any time.",
  "Alege mai întâi un model de invitație.": "Choose an invitation design first.",
  "Ai uitat parola?": "Forgot your password?", "Ți-ai uitat parola?": "Forgot your password?", "Resetare parolă": "Reset password",
  "Scrie adresa de email a contului și îți trimitem un link pentru a alege o parolă nouă.": "Enter your account email and we will send you a link to choose a new password.",
  "Trimite linkul de resetare": "Send reset link", "Se trimite…": "Sending…", "Înapoi la autentificare": "Back to sign in",
  "Dacă există un cont cu această adresă, am trimis un email cu linkul de resetare. Linkul este valabil 1 oră.": "If an account exists for this address, we sent an email with the reset link. The link is valid for 1 hour.",
  "Aproape gata": "Almost done", "Alege o parolă nouă": "Choose a new password", "Parolă nouă": "New password", "Repetă parola nouă": "Repeat new password",
  "Cel puțin 8 caractere.": "At least 8 characters.", "Parolele coincid.": "Passwords match.",
  "Se salvează…": "Saving…", "Cere un link nou": "Request a new link",
  "Linkul de resetare nu este complet. Cere unul nou.": "The reset link is incomplete. Request a new one.",
  "Parola a fost schimbată. Te ducem la autentificare…": "Your password was changed. Taking you to sign in…", "Mergi la autentificare": "Go to sign in",
  "Linkul de resetare este invalid sau a expirat. Cere unul nou.": "The reset link is invalid or has expired. Request a new one.",
  // Navigation & common
  "Funcționalități": "Features", "Modele": "Designs", "Prețuri": "Pricing", "Acasă": "Home",
  "Creează invitația": "Create invitation", "Profilul meu": "My profile", "Panoul meu": "My dashboard",
  "Invitațiile mele": "My invitations", "Facturile mele": "My invoices", "Deconectare": "Log out",
  "Nicio invitație încă": "No invitations yet", "Începe prima ta invitație": "Start your first invitation", "Alege un model din colecție și personalizează-l.": "Choose a model from the collection and personalize it.", "Alege un model": "Choose a model", "Încă nu ai o invitație. Alege un model pentru a începe.": "You don't have an invitation yet. Choose a model to get started.",
  "Începe prin a alege un model": "Start by choosing a model", "Editarea invitației, confirmările și mesele apar după ce alegi un model din colecție.": "The invitation editor, RSVPs and tables appear once you choose a model from the collection.",
  "Primul pas": "First step", "Alege modelul invitației": "Choose your invitation's model", "Deschide colecția, vezi demo-urile și alege modelul care vi se potrivește.": "Open the collection, see the demos and choose the model that suits you.",
  "Contul tău": "Your account", "Detaliile mele": "My details", "Telefon": "Phone",
  "Schimbă parola": "Change password", "Parola curentă": "Current password", "Parola nouă": "New password",
  "Confirmă parola": "Confirm password", "Parolele nu coincid.": "Passwords don't match.",
  "Parola nouă trebuie să aibă minim 8 caractere.": "The new password must be at least 8 characters.",
  "Parola a fost schimbată.": "Your password has been changed.", "Descarcă PDF": "Download PDF",
  "Invitație nouă": "New invitation", "Vezi invitația": "View invitation", "12 Martie 2026": "12 March 2026",
  "Activă · 14 Iunie 2026": "Active · 14 June 2026", "invitta.ro/ioana-andrei · 84 confirmări": "invitta.ro/ioana-andrei · 84 RSVPs",
  "Limbă": "Language", "Salvează": "Save", "Anulează": "Cancel", "Demo": "Demo",
  "Alege Invitația": "Choose this invitation", "Descoperă colecțiile": "Discover the collections",
  "Vezi o invitație demo": "View a demo invitation", "← Înapoi": "← Back", "Înapoi": "Back",
  "Înapoi la editor": "Back to editor", "Înapoi la panou": "Back to dashboard",
  "Se încarcă…": "Loading…", "✓ Salvat": "✓ Saved", "Reîncearcă": "Try again",
  "Ceva nu a mers bine": "Something went wrong", "Reîncarcă pagina sau întoarce-te acasă.": "Reload the page or go back home.",
  "Pagină negăsită": "Page not found", "Pagina pe care o cauți nu există sau a fost mutată.": "The page you are looking for doesn't exist or has been moved.",
  "Autentificare": "Sign in", "Autentifică-te": "Sign in", "Intră în cont": "Sign in", "Creează contul": "Create account",
  "Bun venit înapoi": "Welcome back", "Parolă": "Password", "Email": "Email", "E-mail": "Email",
  "Numele vostru": "Your names", "Ai deja cont?": "Already have an account?", "Nu ai cont?": "Don't have an account?",
  "Creează unul": "Create one", "Creează ceva": "Create something",
  "Două minute. Fără card de credit.": "Two minutes. No credit card.",
  "Cea mai elegantă modalitate de a-ți invita oaspeții.": "The most elegant way to invite your guests.",

  // Landing
  "Invitații online elegante pentru nunta voastră.": "Elegant online invitations for your wedding.",
  "Creează invitația perfectă, primește confirmările invitaților și organizează mesele simplu, într-un singur loc.": "Create the perfect invitation, collect your guests' RSVPs and arrange tables simply, all in one place.",
  "Povestea voastră merită o invitație pe măsură. Invitații digitale elegante, confirmări RSVP și aranjarea meselor, într-un singur loc.": "Your story deserves an invitation to match. Elegant digital invitations, RSVPs and table seating, all in one place.",
  "Colecția 2026": "The 2026 Collection",
  "Colecții": "Collections", "O colecție": "A collection", "pentru fiecare poveste": "for every story",
  "Momentul vostru,": "Your moment,", "doar al vostru": "yours alone", "Totul începe cu": "It all begins with",
  "o invitație.": "an invitation.", "Doar esențialul,": "Only the essentials,", "gândit cu grijă": "thoughtfully designed",
  "pe măsură.": "to match.", "fără griji": "without worry", "în buzunarul fiecăruia": "in everyone's pocket",
  "Cum funcționează": "How it works", "Trei pași simpli, fără efort": "Three simple, effortless steps",
  "Alege un design": "Choose a design", "Trimite invitația": "Send the invitation", "Primește confirmările": "Receive RSVPs",
  "Selectează din colecția noastră de invitații editoriale, creată cu grijă.": "Select from our carefully curated collection of editorial invitations.",
  "Personalizează design-ul și conținutul": "Personalize the design and content",
  "Distribuie linkul personalizat prin WhatsApp, e-mail sau social media.": "Share your personal link via WhatsApp, email or social media.",
  "Vezi toate răspunsurile într-un singur loc, elegant și simplu.": "See every response in one place, elegant and simple.",
  "01 — Personal": "01 — Personal", "02 — Împărtășit": "02 — Shared", "03 — Liniștit": "03 — Calm",
  "Tot ce ai nevoie": "Everything you need", "Experiența": "The experience", "Experiența completă": "The complete experience",
  "Invitație online": "Online invitation", "Confirmări RSVP": "RSVP confirmations", "Aranjare la mese": "Table seating",
  "Guest list elegant": "Elegant guest list", "Link personalizat": "Personal link",
  "Pagina ta personalizată, mereu disponibilă.": "Your personal page, always available.",
  "Răspunsurile invitaților, ordonate frumos.": "Guest responses, beautifully organized.",
  "Drag & drop intuitiv, vizual și satisfăcător.": "Intuitive, visual and satisfying drag & drop.",
  "Listă completă cu preferințe și mesaje.": "A complete list with preferences and messages.",
  "invitta.ro/ioana-andrei — simplu, memorabil.": "invitta.ro/ioana-andrei — simple, memorable.",
  "Numele, data, locurile, povestea și fotografiile voastre. Schimbați orice și vedeți invitația prinzând viață în timp real.": "Your names, date, venues, story and photos. Change anything and watch the invitation come to life in real time.",
  "Un singur link, trimis pe WhatsApp. Invitații deschid invitația pe telefon și confirmă prezența în câteva secunde.": "One link, sent on WhatsApp. Guests open the invitation on their phone and RSVP in seconds.",
  "Toate confirmările într-un singur loc. Așezați invitații la mese cu un simplu gest și vedeți imediat locurile libere.": "All RSVPs in one place. Seat guests with a single gesture and instantly see free seats.",
  "Fiecare design este compus ca o papetărie de nuntă — tipografie atentă, ritm și liniște.": "Each design is composed like wedding stationery — careful typography, rhythm and calm.",
  "Paletă": "Palette", "Paletă: alb, gri și negru": "Palette: white, grey and black",
  "Romantic · Delicat": "Romantic · Delicate", "Cald · Toscan": "Warm · Tuscan", "Sofisticat · Nocturn": "Sophisticated · Nocturnal",
  "Buchet de bujori": "Peony bouquet",
  "Mirele și mireasa mergând pe o alee, mireasa privind peste umăr": "The groom and bride walking down a path, the bride looking over her shoulder",
  "Mireasa și mirele întinzându-și mâinile unul spre celălalt": "The bride and groom reaching out to each other",
  "Iubit de cuplurile noastre": "Loved by our couples", "Povești adevărate": "Real stories",
  "Invitația noastră a primit atâtea complimente. Totul a fost extrem de simplu și elegant.": "Our invitation received so many compliments. Everything was extremely simple and elegant.",
  "Am organizat 180 de invitați fără stres. Funcția de aranjare a meselor e magică.": "We organized 180 guests stress-free. The table seating feature is magic.",
  "Pur și simplu frumos. Părea că am angajat un designer doar pentru noi.": "Simply beautiful. It felt like we'd hired a designer just for us.",
  "Mai 2025": "May 2025", "Iulie 2025": "July 2025", "August 2025": "August 2025",
  "Alege pachetul potrivit": "Choose the right plan", "Plată unică. Fără abonament.": "One-time payment. No subscription.",
  "Pentru cuplurile care iubesc detaliile": "For couples who love the details",
  "Începe gratuit": "Start for free", "Fără limite": "No limits", "Invitați nelimitați": "Unlimited guests",
  "200 invitați": "200 guests", "1 design": "1 design", "Toate design-urile": "All designs",
  "Personalizare avansată": "Advanced customization", "Personalizare completă": "Full customization",
  "Domeniu propriu": "Custom domain", "Designer dedicat": "Dedicated designer", "Suport prioritar": "Priority support",
  "Drag & drop pentru așezarea perfectă": "Drag & drop for perfect seating",
  "Creează invitația voastră": "Create your invitation", "Cu drag, pentru cei dragi.": "With love, for your loved ones.",
  "Invitații digitale create cu eleganță. Momente speciale, împărtășite cu cei dragi.": "Digital invitations crafted with elegance. Special moments, shared with loved ones.",
  "Linkul tău: invitta.ro/ioana-andrei": "Your link: invitta.ro/ioana-andrei",
  "Cel mai popular": "Most popular", "Popular": "Popular",

  // Dashboard
  "Bine ai venit, Ioana": "Welcome, Ioana", "Ce vrei să faci astăzi?": "What would you like to do today?",
  "Totul merge perfect pentru ziua voastră. Iată o privire calmă asupra organizării.": "Everything is on track for your day. Here is a calm overview of your planning.",
  "Confirmați": "Confirmed", "În așteptare": "Pending", "Refuzați": "Declined", "Total invitați": "Total guests",
  "Confirmat": "Confirmed", "Refuzat": "Declined", "Toți": "All",
  "Editează invitația": "Edit invitation", "Vezi RSVP-uri": "View RSVPs", "Aranjează mesele": "Arrange tables",
  "Distribuie invitația": "Share invitation", "Invitația": "Invitation", "Invitația voastră": "Your invitation",
  "Confirmări": "RSVPs", "Mese": "Tables", "Invitați": "Guests", "Invitații voștri": "Your guests",
  "Confirmările și mesajele invitaților": "Your guests' RSVPs and messages",
  "Caută invitat...": "Search guest...", "Exportă lista": "Export list", "Niciun invitat găsit.": "No guests found.",
  "Nume": "Name", "Status": "Status", "Persoane": "People", "Masă": "Table", "Meniu": "Menu",
  "Mesaj": "Message", "Activă": "Active", "Ascunsă": "Hidden",
  "14 Iunie 2026 · 86 zile rămase": "June 14, 2026 · 86 days left", "14 Iunie 2026": "June 14, 2026",
  "5 Septembrie 2026": "September 5, 2026",

  // Tables
  "Așezarea la mese": "Table seating", "Masă nouă": "New table", "Masa nouă": "New table", "Grup nou": "New group",
  "Nicio masă încă": "No tables yet", "Folosește „Masă nouă\" pentru a începe": "Use “New table” to get started",
  "Pentru a începe": "To get started", "Nume masă *": "Table name *", "Capacitate *": "Capacity *",
  "Formă": "Shape", "Rotundă": "Round", "Pătrat": "Square", "Ovală": "Oval", "Dreptung.": "Rect.",
  "Note (opțional)": "Notes (optional)", "Note despre această masă...": "Notes about this table...",
  "Prezidiu": "Head table", "Salonul Principal": "Main hall", "Element nou": "New item",
  "Sus": "Up", "Jos": "Down", "Culoare": "Color", "Locuri": "Seats", "Neasignați": "Unassigned",

  // Builder
  "Personalizați fiecare detaliu. Modificările sunt salvate automat.": "Customize every detail. Changes are saved automatically.",
  "Editor · Informații": "Editor · Details", "Previzualizare": "Preview",
  "Deschide previzualizarea într-o pagină nouă": "Open the preview in a new page",
  "Secțiuni": "Sections", "Secțiuni invitație": "Invitation sections", "Cuprins invitație": "Invitation contents",
  "Rearanjează ordinea sau dezactivează secțiuni pe care nu le vrei": "Reorder or turn off sections you don't want",
  "Renunț": "Cancel", "Da, șterge": "Yes, delete", "Se șterge…": "Deleting…",
  "Meniul invitației": "Invitation menu", "Titlu meniu": "Menu title", "Link către data nunții": "Link to the wedding date", "Link către locații": "Link to the venues", "Link către program": "Link to the schedule", "Link către confirmare": "Link to the RSVP", "Link către poveste": "Link to the story",
  "Textul din stânga sus (ex. „Nunta noastră”)": "Text in the top-left corner (e.g. “Our wedding”)", "Afișează textul din stânga sus (și data de sub el)": "Show the top-left text (and the date under it)",
  "Antetul și meniul invitației": "Invitation header and menu", "Afișează antetul (titlul și data)": "Show the header (title and date)", "Titlu antet": "Header title", "Data din antet": "Header date", "Linkuri de navigare": "Navigation links",
  "Confidențialitate": "Privacy", "Informații legale": "Legal information", "← Înapoi la site": "← Back to the site", "Ultima actualizare:": "Last updated:",
  "Politica de confidențialitate": "Privacy policy", "Termeni și condiții": "Terms and conditions", "Cookie-uri": "Cookies", "Cookie-uri și stocare locală": "Cookies and local storage",
  "Informare despre cookie-uri": "Cookie notice", "Află mai mult": "Learn more", "Am înțeles": "Got it",
  "Folosim doar cookie-uri necesare funcționării site-ului (de exemplu cel care te ține autentificat). Nu folosim cookie-uri de reclamă sau de urmărire.": "We only use the cookies the site needs to work (for example the one that keeps you signed in). We do not use advertising or tracking cookies.",
  "Am citit și sunt de acord cu": "I have read and agree to the", "Termenii și condițiile": "Terms and conditions", "și cu": "and the",
  "Buchet de bujori roz așezat pe parbrizul unei mașini de epocă": "A bouquet of pink peonies resting on the windscreen of a vintage car",
  "Invitația ta nu este activă încă": "Your invitation is not active yet", "Această invitație nu este activă încă": "This invitation is not active yet",
  ": linkul pentru invitați și RSVP se deschid după plată.": ": the guest link and RSVP open after payment.", "Linkul tău: invitta.ro/": "Your link: invitta.ro/",
  "Neplătită · nepublicată": "Unpaid · unpublished", "Activă · plătită": "Active · paid", "confirmări": "RSVPs", "Plătește 199 lei": "Pay 199 lei",
  "Fiecare invitație se plătește separat": "Each invitation is paid for separately",
  "Mărimea textului din antet · 100%": "Cover text size · 100%",
  "Titlul și data din colțul de sus și linkurile de navigare din stânga, care duc la fiecare secțiune": "The title and date in the top corner and the navigation links on the left, which lead to each section",
  "Ex: Nunta noastră": "E.g. Our wedding",
  "Aceeași dată ca „Text înlocuire dată” din secțiunea Data și numărătoarea inversă": "Same date as “Date replacement text” in the Date and countdown section",
  "După plată, linkul pentru invitați și confirmările RSVP se activează, iar factura ta apare în „Facturile mele”.": "After payment, the guest link and RSVP confirmations are activated, and your invoice appears in “My invoices”.",
  "Nu ai nicio factură încă.": "You have no invoices yet.", "Folosește „Masă nouă” pentru a începe": "Use “New table” to get started",
  "+ Adaugă fotografii": "+ Add photos", "Adaugă invitat": "Add guest",
  "Până la 12 poze (0/12). Pozele se micșorează automat ca invitația să se salveze și să se încarce repede.": "Up to 12 photos (0/12). Photos are resized automatically so the invitation saves and loads quickly.",
  "Font": "Font", "Alege fontul": "Choose a font", "Font secțiune": "Section font",
  "Alege data nunții.": "Choose the wedding date.", "Data nu este validă.": "The date is not valid.", "Data nunții este în trecut.": "The wedding date is in the past.", "Data este prea îndepărtată (cel mult 5 ani).": "The date is too far away (5 years at most).", "Termenul limită este în trecut.": "The deadline is in the past.", "Termenul limită trebuie să fie înainte de data nunții.": "The deadline must be before the wedding date.",
  "Text sub titlu": "Text under the title", "Ex: 12 Iunie 2027 · București": "E.g. 12 June 2027 · Bucharest",
  "Parola trebuie să aibă cel puțin 8 caractere, o literă mare, o literă mică și o cifră.": "The password must be at least 8 characters long and include an uppercase letter, a lowercase letter and a number.",
  "Șterge contul": "Delete account", "Sigur vrei să îți ștergi contul?": "Are you sure you want to delete your account?", "Da, șterge contul": "Yes, delete my account", "Parola": "Password", "Parola este incorectă.": "The password is incorrect.",
  "Se șterg definitiv contul, toate invitațiile, listele de invitați, confirmările, mesele și facturile. Linkurile trimise invitaților nu vor mai funcționa, iar sumele plătite nu se returnează. Acțiunea nu poate fi anulată.": "Your account, all invitations, guest lists, RSVPs, tables and invoices are permanently deleted. The links sent to your guests will stop working, and amounts paid are not refunded. This cannot be undone.",
  "Toate datele tale dispar definitiv. Ca să confirmi, scrie parola contului.": "All your data is permanently deleted. To confirm, enter your account password.",
  "Persoane confirmate": "People attending",
  "Invitații (persoane sau grupuri)": "Invitations (people or groups)",
  "Invitații totale": "Total invitations", "Invitații fără răspuns": "Invitations without a reply",
  "Răspunsuri primite": "Replies received",
  "Invitații confirmate": "Invitations confirmed",
  "Invitații trimise": "Invitations sent",
  "indisponibil": "unavailable",
  "din selecție": "from selection",
  "Nu vin": "Not coming",
  "Numărul de persoane care vin, inclusiv însoțitorii. Acesta e numărul pentru sală și catering.": "The number of people coming, including their companions. This is the number for the venue and catering.",
  "Toate rândurile din listă, indiferent de răspuns. Un rând poate fi o persoană sau un grup.": "All rows in the list, whatever the reply. A row can be one person or a group.",
  "Invitațiile care au răspuns, cu „Vine” sau „Nu vine”.": "Invitations that replied, with “Coming” or “Not coming”.",
  "Invitațiile (persoane sau grupuri) cu răspunsul „Vine”.": "Invitations (people or groups) that replied “Coming”.",
  "Linkul invitației se trimite în afara aplicației (de exemplu pe WhatsApp), deci nu putem număra câte invitații ați trimis.": "The invitation link is sent outside the app (for example on WhatsApp), so we cannot count how many invitations you sent.",
  "Afișezi doar:": "Showing only:",
  "Vezi toate": "Show all",
  "Vine": "Coming",
  "Nu vine": "Not coming",
  "Fără răspuns": "No reply",
  "(inclusiv însoțitorii)": "(including companions)",
  "confirmate": "confirmed",
  "Căutare:": "Search:",
  "Cu mențiuni speciale": "With special notes",
  "Vine cu +1": "Coming with +1", "Cu însoțitori": "With companions",
  "Invitații": "Invitations",
  "Niciun răspuns încă": "No replies yet",
  "Confirmările apar aici după ce activezi invitația și trimiți linkul.": "RSVPs will appear here once you activate the invitation and send the link.",
  "Confirmările apar aici pe măsură ce invitații răspund la linkul invitației.": "RSVPs will appear here as guests reply to the invitation link.",
  "Neplătită": "Unpaid",
  "Schimbă": "Change",
  "Termenul de confirmare a trecut.": "The RSVP deadline has passed.",
  "Cum aranjezi mesele": "How to arrange the tables",
  "Se încarcă mesele…": "Loading the tables…",
  "Se încarcă invitații…": "Loading the guests…",
  "În curând": "Coming soon",
  "Micșorează": "Zoom out",
  "Mărește": "Zoom in",
  "Resetează zoomul": "Reset zoom",
  "Apasă „Masă nouă” și alege forma, numărul de locuri și o culoare.": "Press “New table” and choose the shape, the number of seats and a colour.",
  "Invitații cu statusul „Confirmat” apar în stânga, la „Neasignați”. Caută-i după nume.": "Guests with the “Confirmed” status appear on the left, under “Unassigned”. Search them by name.",
  "Trage un invitat peste o masă ca să îl așezi. Trage-l înapoi în listă ca să îl scoți de la masă.": "Drag a guest onto a table to seat them. Drag them back to the list to remove them from the table.",
  "Folosește − și ＋ din partea de jos ca să mărești sau să micșorezi planul.": "Use − and ＋ at the bottom to zoom the plan in or out.",
  "Modificările se salvează automat.": "Changes are saved automatically.",
  "Apasă Esc ca să închizi această fereastră.": "Press Esc to close this window.",
  "masă": "table",
  "Nesalvat": "Not saved",
  "Apasă sau trage pe poză ca să alegi partea care se vede.": "Click or drag on the picture to choose which part is shown.", "Centrează": "Center", "Această parolă apare în listele publice de parole furate. Alegeți alta.": "This password appears in public lists of stolen passwords. Please choose another one.", "cel puțin 8 caractere": "at least 8 characters", "o literă mică": "a lowercase letter", "o literă mare": "an uppercase letter", "o cifră sau un caracter special": "a digit or a special character", "(îndeplinit)": "(met)", "(neîndeplinit)": "(not met)", "Parola trebuie să aibă cel puțin 8 caractere, o literă mare, o literă mică și o cifră sau un caracter special.": "The password must be at least 8 characters long and include an uppercase letter, a lowercase letter and a digit or a special character.", "Alege pachetul": "Choose the package", "Un singur pachet, complet": "One package, everything included", "Alege o parolă mai greu de ghicit.": "Choose a password that is harder to guess.", "Unde apar linkurile": "Where the links appear", "Sus, în antet": "At the top, in the header", "În stânga, pe margine": "On the left side", "Încearcă din nou": "Try again", "Previzualizare — răspunsurile nu se trimit": "Preview — replies are not sent", "Întunecare poză": "Darken picture", "Mărește dacă textul alb se citește greu pe poză.": "Increase it if the white text is hard to read on the picture.", "Nunta noastră și părinții": "Our wedding and parents", "Arată părinții și nașii": "Show parents and godparents", "Data nunții, numărătoarea inversă, părinții și nașii": "Wedding date, countdown, parents and godparents", "Așa se vede în secțiune": "How it looks in the section", "Partea din poză care se vede": "Part of the picture that is shown",
  "Modificări nesalvate": "Unsaved changes",
  "Personalizați fiecare detaliu. Modificările se salvează automat la fiecare 30 de secunde, sau imediat cu butonul „Salvează”.": "Customize every detail. Changes are saved automatically every 30 seconds, or right away with the “Save” button.",
  "✓ Salvat automat": "✓ Saved automatically",
  "Activează invitația ca să poți trimite linkul și să primești confirmările.": "Activate the invitation so you can send the link and receive RSVPs.",
  "Trimite linkul invitației ca să primești primele confirmări.": "Send the invitation link to receive your first RSVPs.",
  "Astăzi e ultima zi pentru confirmări.": "Today is the last day for RSVPs.",
  "Iată o privire calmă asupra confirmărilor și a organizării.": "Here is a calm look at your RSVPs and planning.",
  "din": "of",
  "Până pe": "By",
  "invitat": "guest",
  "Eveniment": "Event",
  "Filtre": "Filters",
  "Participare": "Attendance",
  "Altele": "Other",
  "Alege invitați": "Choose guests",
  "Fără meniu": "No menu",
  "Meniu ales": "Chosen menu",
  "Mențiuni speciale": "Special notes",
  "inclusiv însoțitorii": "including companions",
  "Pâlnia confirmărilor": "RSVP funnel",
  "Adaugă participant": "Add attendee", "Adaugă": "Add", "Nume *": "Name *", "Număr de persoane": "Number of people",
  "Scrie numele participantului.": "Write the attendee's name.",
  "Anterior": "Previous", "Următor": "Next", "Pagina anterioară": "Previous page", "Pagina următoare": "Next page",
  "Paginile listei de invitați": "Guest list pages",
  "Editează participant": "Edit attendee", "Editează": "Edit", "Acțiuni": "Actions",
  "Rândul dispare din listă și din totaluri, iar persoanele lui sunt scoase de la mese. Nu se poate anula.": "The row leaves the list and the totals, and its people are taken off the tables. This cannot be undone.",
  "Meniul se alege doar pentru cei care vin.": "A menu is chosen only for those attending.",
  "Meniul și numărul de persoane contează doar pentru cei care vin.": "The menu and number of people only count for those attending.",
  "Confirmările apar aici pe măsură ce invitații răspund la linkul invitației, sau când adaugi un participant manual.": "RSVPs appear here as guests reply to the invitation link, or when you add an attendee by hand.",
  "Porții pe tip de meniu": "Portions by menu type",
  "Rata de răspuns": "Response rate",
  "Resetează filtrele": "Reset filters",
  "Doar participanții confirmați. Meniul unui grup se aplică tuturor membrilor; excepțiile apar în mențiunile speciale.": "Confirmed attendees only. A group's menu applies to all its members; exceptions appear in the special notes.",
  "Linkul invitației se trimite manual, așa că „Invitații trimise” sunt deocamdată egale cu răspunsurile primite.": "The invitation link is sent manually, so “Invitations sent” currently equals the replies received.",
  "invitații trimise": "invitations sent",
  "invitație trimisă": "invitation sent",
  "invitați": "guests",
  "Caută după nume...": "Search by name...",
  "Caută după nume": "Search by name",
  "Distribuția răspunsurilor": "Distribution of replies",
  "Numele tău": "Your name",
  "Nume și prenume": "Full name",
  "Meniu invitație": "Invitation menu",
  "Niciun rezultat": "No results",
  "Niciun invitat nu îndeplinește toate filtrele active.": "No guest meets all the active filters.",
  "Niciun invitat încă": "No guests yet",
  "Datele filtrate": "Filtered data",
  "Toate datele": "All data",
  "Niciun filtru activ": "No active filter",
  "Nu există încă răspunsuri de afișat.": "There are no replies to show yet.",
  "invitație confirmată": "invitation confirmed", "invitații confirmate": "invitations confirmed",
  "Elegante": "Elegant", "De mână": "Handwritten", "Moderne": "Modern", "Resetează": "Reset", "Mărimea textului din antet": "Cover text size", "Font pentru numele din antet": "Font for the cover names", "Micșorează textul": "Make text smaller", "Mărește textul": "Make text bigger",
  "Informații generale": "General information", "Sărbătoriți": "The couple", "Sărbătoriți,": "The couple,",
  "Despre sărbătoriți": "About the couple", "Mireasă": "Bride", "Mire": "Groom",
  "Prenume mireasă": "Bride's first name", "Nume mireasă": "Bride's last name",
  "Prenume mire": "Groom's first name", "Nume mire": "Groom's last name",
  "Părinții și nașii": "Parents and godparents", "Numele părinților": "Parents' names", "Numele nașilor": "Godparents' names",
  "Etichetă părinți": "Parents label", "Etichetă nași": "Godparents label",
  "Cum sunt prezentați părinții": "How the parents are introduced",
  "Ex: Maria și Cristi Popescu": "E.g. Maria and Cristi Popescu", "Ex: Andreea și Vlad Marin": "E.g. Andreea and Vlad Marin",
  "Dragii noștri părinți": "Our dear parents", "Părinții noștri": "Our parents", "Nașii": "Godparents",
  "Împreună cu nașii": "Together with our godparents",
  "Detalii locații": "Venue details", "Detaliile evenimentului": "Event details",
  "Cununia civilă": "Civil ceremony", "Cununia religioasă": "Religious ceremony", "Petrecerea": "Reception",
  "Locație cununie religioasă": "Religious ceremony venue", "Denumire local": "Venue name",
  "Adresa": "Address", "Orașul și țara": "City and country", "Data și ora": "Date and time", "Ora": "Time",
  "Data nunții": "Wedding date", "Data nunții și textele din contor": "Wedding date and countdown texts",
  "Numărătoare inversă": "Countdown", "Secțiune numărătoare": "Countdown section",
  "Cum apare data afișată": "How the date is displayed", "Text înlocuire dată": "Date override text",
  "Text înlocuire nume": "Name override text",
  "Prima pagină": "Home section", "Imaginea de fundal și textele din antet": "Background image and header texts",
  "Imagine de fundal pentru prima pagină": "Background image for the first page",
  "Filtru imagine de pe prima pagină": "Home image filter", "Întunecă imaginea pentru lizibilitate": "Darken the image for readability",
  "Text mic din antet": "Small header text", "Font pentru textul din antet": "Header text font",
  "Text introducere": "Intro text", "Fără imagine": "No image", "Încarcă imagine": "Upload image",
  "Galerie foto": "Photo gallery", "Muzică & video": "Music & video", "Muzică de fundal": "Background music",
  "ID video Youtube": "YouTube video ID", "Doar codul, ex: Lvy4vG4Ns94": "Code only, e.g. Lvy4vG4Ns94",
  "Secțiune descriere": "Description section", "Secțiune mulțumire": "Thank-you section", "Mulțumire": "Thank you",
  "Text mesaj personalizat": "Custom message text", "Titlu": "Title", "Descriere": "Description",
  "Opțiuni confirmare": "RSVP options", "Termen limită confirmare": "RSVP deadline",
  "Întreabă numărul de persoane": "Ask for number of guests", "Întreabă preferințele de meniu": "Ask for menu preferences",
  "Paleta și tema invitației": "Invitation palette and theme", "Fonturi": "Fonts", "Culori": "Colors",
  "Lasă necompletată dacă nu o vrei în invitație.": "Leave empty if you don't want it in the invitation.",
  "Povestea noastră": "Our story", "Povestea voastră": "Your story", "Povestea": "Story", "Program": "Schedule", "Confirmare": "RSVP",
  "Confirmare RSVP": "RSVP confirmation", "Locația": "Location", "Hartă": "Map", "Vezi hartă": "View map",
  "Ne-am cunoscut într-o seară de toamnă, în Cișmigiu...": "We met one autumn evening in Cișmigiu...",
  "Ne-am cunoscut într-o seară de toamnă, în Cișmigiu. Au trecut șapte ani, două case și nenumărate amintiri.": "We met one autumn evening in Cișmigiu. Seven years, two homes and countless memories later.",

  // Invitation / preview
  "Modul de previzualizare — doar vizualizare": "Preview mode — view only",
  "Ne căsătorim!": "We're getting married!", "Nunta noastră": "Our wedding", "Vino alături de noi": "Join us",
  "Vă invităm la nunta noastră": "You're invited to our wedding",
  "Astăzi vă invităm să ne fiți alături în cea mai frumoasă zi a vieții noastre.": "We invite you to join us on the most beautiful day of our lives.",
  "↓ Descoperă povestea": "↓ Discover the story", "Cum totul a început": "How it all began",
  "Primul capitol": "The first chapter", "Programul zilei": "The day's schedule", "Când și unde": "When and where",
  "Când?": "When?", "Detalii mai jos.": "Details below.",
  "Cocktail de bun venit": "Welcome cocktail", "Cina festivă": "Festive dinner", "Dansul mirilor": "First dance",
  "Și petrecere până dimineața": "And a party until dawn",
  "Cununia religioasă va avea loc la": "The religious ceremony will take place at",
  "pe urmă vom sărbători evenimentul la": "then we will celebrate at",
  "Deschide în Google Maps →": "Open in Google Maps →",
  "Vei participa?": "Will you attend?", "Particip": "Attending", "Nu particip": "Not attending",
  "Particip cu drag": "Gladly attending", "Nu pot ajunge": "Can't make it", "Nu pot să particip": "I can't attend",
  "Da, confirm prezența": "Yes, I'll attend", "Confirmă prezența": "Confirm attendance",
  "Număr persoane": "Number of guests", "Numărul de persoane": "Number of guests",
  "Alege număr persoane ⌄": "Choose number of guests ⌄", "Alege tip meniu ⌄": "Choose menu type ⌄",
  "Vei veni cu copii? ⌄": "Will you bring children? ⌄", "Dorești cazare? ⌄": "Do you need accommodation? ⌄",
  "Tip meniu": "Menu type", "Preferințe meniu": "Menu preferences",
  "Mesaj pentru miri (opțional)": "Message for the couple (optional)", "Mesaj pentru miri": "Message for the couple",
  "Vrei să ne transmiți ceva?": "Anything you'd like to tell us?",
  "Distribuie": "Share", "Copiază linkul": "Copy link", "✓ Copiat": "✓ Copied", "Deschide": "Open", "Închide": "Close", "Se generează linkul…": "Generating link…",
  "Copiază linkul și trimite-l invitaților. Oricine îl deschide vede invitația.": "Copy the link and send it to your guests. Anyone who opens it sees the invitation.",
  "Imaginile încărcate de pe dispozitiv nu sunt incluse în link; cele alese din galerie apar normal.": "Images uploaded from your device are not included in the link; gallery images appear normally.", "Trimite confirmarea": "Send RSVP",
  "Te rugăm să confirmi până la 1 Mai 2026.": "Please RSVP by May 1, 2026.",

  // Public models page & demo content
  "Deschide demo-ul oricărui model, fără cont. Doar editarea invitației și confirmările au nevoie de autentificare.": "Open any model's demo without an account. Only editing the invitation and RSVPs need sign-in.",
  "Vezi demo": "View demo", "Alege acest model": "Choose this model",
  "Nu știi ce ți se potrivește? Vezi pachetele și prețurile.": "Not sure what suits you? See the plans and prices.",
  "Vezi toate modelele": "See all designs", "Înapoi acasă": "Back home", "Sau": "Or",
  "vezi modelele fără cont": "browse the designs without an account",
  "vezi mai întâi modelele": "see the designs first",
  "Bine ai venit": "Welcome", "Vezi modelele și demo-urile fără cont.": "Browse the designs and demos without an account.",
  "O vară în Positano": "A summer in Positano", "O seară de iarnă": "A winter evening",
  "O dimineață de primăvară": "A spring morning",
  "Ne-am promis unul altuia pe o terraceță deasupra mării, între lămâi și apus. Ne place să ne spuneți povestea noastră exact așa cum este: caldă, lentă și plină de soare.": "We promised each other on a little terrace above the sea, between lemons and sunset. We like to tell our story exactly as it is: warm, slow and full of sun.",
  "Andrei a întrebat-o pe Ioana să se mărite cu el într-o seară de Crăciun, într-un hol plin de lumini. Ne place să ne spunem povestea în ton cu ziua: elegantă, nocturnă și puțin cinematografică.": "Andrei asked Ioana to marry him on a Christmas evening, in a hall full of lights. We like to tell our story in keeping with the day: elegant, nocturnal and a little cinematic.",
  "Ne-am cunoscut la o târg de flori, într-o dimineață de primăvară, amândoi căutând aceeași lalea. Ne place să ne spunem povestea simplu, cu flori, cafea și multă răbdare.": "We met at a flower market on a spring morning, both reaching for the same tulip. We like to tell our story simply, with flowers, coffee and a lot of patience.",
  "Grădina Villei Aurora": "Villa Aurora's garden",
  "Aperitiv în livadă": "Aperitifs in the orchard", "Sub măslii și lumânări": "Among olive trees and candles",
  "Cina italiană": "Italian dinner", "Terasa cu pergole": "The pergola terrace",
  "Petrecere până dimineața": "Party until morning", "Și prima dansare a mirilor": "And the couple's first dance",
  "Salonul de Oglinzi": "The Mirrors Hall", "Cina de gală": "Gala dinner", "Sala Balurilor": "The Ballroom",
  "Primul dans": "The first dance", "În sunete de viori": "To the sound of violins",
  "Grădina cu trandafiri": "The rose garden", "Ceai și prăjituri": "Tea and cake",
  "În sere, sub lumânări": "In the greenhouses, by candlelight", "Șura de lemn": "The wooden barn",
  "Dans sub lumânări": "Dancing under candles", "Biserica Sfântul Anton": "Saint Anthony Church",
  "Sat Manasia, jud. Ialomița": "Manasia village, Ialomița county",
  "Sinaia, jud. Prahova": "Sinaia, Prahova county", "București": "Bucharest",
  "Brașov, jud. Brașov": "Brașov, Brașov county",
  "Mulțumim!": "Thank you!", "Confirmarea ta a fost trimisă cu drag.": "Your RSVP has been sent with love.",
  "Vă mulțumim că ne sunteți alături.": "Thank you for being with us.",
  "Cu drag": "With love", "Cu drag, Ioana & Andrei": "With love, Ioana & Andrei",
  "Powered by Invitta RSVP": "Powered by Invitta RSVP",
  "Meniu clasic": "Classic menu", "Meniu vegetarian": "Vegetarian menu", "Meniu copii": "Kids menu",
  "Clasic": "Classic", "Vegetarian": "Vegetarian", "Copii": "Kids", "Fără preferințe": "No preference",
  "zile": "days", "ore": "hours", "minute": "minutes", "secunde": "seconds",
  "Zile": "Days", "Ore": "Hours", "Minute": "Minutes", "Secunde": "Seconds", "Până la ziua cea mare": "Until the big day", "și": "and",
  // Extra
  "Povestea voastră merită o invitație": "Your story deserves an invitation", "Pur · Atemporal": "Pure · Timeless",
  "Nu doar o invitație.": "Not just an invitation.", "al zilei voastre.": "of your day.",
  "Mireasa": "Bride", "Mirele": "Groom", "Data": "Date", "Începe personalizarea": "Start personalizing",
  "RSVP de bază": "Basic RSVP", "Alege": "Choose", "Recomandat": "Recommended", "50 invitați": "50 guests",
  "Nu ai cont încă?": "Don't have an account yet?", "🖼  Galerie": "🖼  Gallery", "Galerie": "Gallery",
  "↑  Încarcă poză": "↑  Upload photo",
  "🖼  Fundal": "🖼  Background", "🖼  Fundal ✓": "🖼  Background ✓",
  "Rearanjează ordinea, dezactivează secțiuni sau alege o imagine de fundal pentru fiecare": "Reorder, hide sections or pick a background image for each one",
  "Sursă": "Source", "Dimensiuni": "Dimensions", "Mărime": "Size", "Încărcată de tine": "Uploaded by you", "🗑  Șterge": "🗑  Delete", "Șterge": "Delete",
  "* Prin încărcarea pozelor, confirmi că imaginile îți aparțin și nu încalcă restricții de drept de autor.": "* By uploading photos, you confirm the images are yours and don't infringe copyright.",
  "Sumar": "Summary", "Ajutor": "Help", "Salvat automat": "Saved automatically", "Neasignați (": "Unassigned (",
  "partener": "partner", "libere": "free", "· Prezidiu": "· Head table", "locuri ocupate ·": "seats taken ·", "mese": "tables",
  "standard": "standard", "vegetarian": "vegetarian", "vegan": "vegan",
  "Unde?": "Where?", "Cazare": "Accommodation", "Până la": "By", "din Săliștea de Sus": "in Săliștea de Sus",
  "nunta noastră": "our wedding", "Familia Dumitrescu": "The Dumitrescu family", "Domeniul Manasia · Terasă": "Domeniul Manasia · Terrace",
  "Ne-am cunoscut într-o seară de toamnă, în Cișmigiu. Au trecut șapte ani, două case și nenumărate amintiri. Astăzi vă invităm să ne fiți alături în cea mai frumoasă zi a vieții noastre.": "We met one autumn evening in Cișmigiu. Seven years, two homes and countless memories later, we invite you to join us on the most beautiful day of our lives.",
  "Andreea și Vlad Marin": "Andreea and Vlad Marin", "Maria și Cristi Popescu": "Maria and Cristi Popescu", "Ioana și Mihai Ionescu": "Ioana and Mihai Ionescu",
  "Petru și Tudorița Vlad": "Petru and Tudorița Vlad",
  // Evening timeline & dinner menu (default copy + editor)
  "Seara": "The night", "Programul serii": "Evening schedule", "Cina": "The dinner", "Meniul": "The menu",
  "Program și meniu": "Schedule & menu", "Ceremonia": "Ceremony",
  "Drumul de la biserică până la locația petrecerii durează zece minute, iar vremea poate fi răcoroasă.": "The drive from the church to the party venue takes ten minutes, and the weather may be chilly.",
  "La biserică · intrarea se face cu 15 minute mai devreme": "At the church · please arrive 15 minutes early",
  "Vin fiert și cocktailuri": "Mulled wine & cocktails", "În foaier, sub candelabre": "In the foyer, under the chandeliers",
  "Cina la lumina lumânărilor": "Candlelit dinner", "În salonul principal": "In the main hall",
  "Urmat de dansul nașilor și al părinților": "Followed by the godparents' and parents' dance",
  "Tortul mirilor": "The wedding cake", "Un pahar de șampanie pentru toți invitații": "A glass of champagne for every guest",
  "Ultimul dans": "Last dance", "Ne vedem pe ringul de dans până la ultima melodie": "See you on the dance floor until the very last song",
  "Domeniul Manasia · 19:30": "Domeniul Manasia · 7:30 PM",
  "Pentru început": "To begin", "Apoi": "Then", "Pentru final": "To finish", "Toată noaptea": "All night",
  "Scoici sote, sos de unt cu șampanie": "Seared scallops, champagne beurre blanc",
  "Mușchi de vită, trufe negre, cartofi sufflé": "Beef fillet, black truffle, pommes soufflées",
  "sau risotto cu ciuperci pentru vegetarieni": "or mushroom risotto for vegetarians",
  "Croquembouche cu castane glasate": "Croquembouche with candied chestnuts",
  "Șampanie și vinuri selecționate": "Champagne and selected wines",
  "Notă de final": "Closing note", "Subtitlu": "Subtitle", "Ilustrație": "Illustration", "Titlu moment": "Moment title",
  "Denumire fel": "Course name", "Preparat": "Dish", "Mențiune": "Note",
  "Ex: Pentru început, Fel principal": "E.g. To begin, Main course", "Linia mică, cursivă. Ex: varianta vegetariană": "The small italic line. E.g. the vegetarian option",
  "Ex: locația și ora cinei": "E.g. the venue and the time of dinner",
  "Cronologia evenimentelor, afișată cu ilustrații în invitație.": "The timeline of events, shown with illustrations in the invitation.",
  "Felurile de mâncare, afișate într-un cadru ornamental.": "The courses, shown in an ornamental frame.",
  "+ Adaugă moment": "+ Add a moment", "+ Adaugă fel de mâncare": "+ Add a course",
  // Collection browser
  "Ne căsătorim": "We're getting married", "Alege invitația": "Choose this invitation",
  "modele": "designs",
  "Modelele recomandate": "Recommended designs",
  "Filtrează modelele": "Filter the designs", "Modelele din colecție": "Designs in the collection",
  "Paleta de culori a modelului": "The design's colour palette", "Vezi demo →": "View demo →",
  "Program, hartă, RSVP": "Schedule, map, RSVP", "Program ilustrat, meniu": "Illustrated schedule, menu",
  "Plic cu sigiliu, dress code": "Wax-seal envelope, dress code",
  // Burgundy Seal model
  "Atinge sigiliul pentru a deschide": "Tap the seal to open", "Deschide invitația": "Open the invitation",
  "Dress code": "Dress code", "Locație": "Location", "Detalii eveniment": "Event details",
  "Duminică": "Sunday", "Luni": "Monday", "Marți": "Tuesday", "Miercuri": "Wednesday", "Joi": "Thursday", "Vineri": "Friday", "Sâmbătă": "Saturday",
  "Ianuarie": "January", "Februarie": "February", "Martie": "March", "Aprilie": "April", "Mai": "May", "Iunie": "June", "Iulie": "July",
  "Septembrie": "September", "Octombrie": "October", "Noiembrie": "November", "Decembrie": "December",
  "la": "at", "Cina și toasturi": "Dinner & toasts", "Să petrecem!": "Let's party!", "Artificii și rămas bun": "Sparklers send-off",
  "Paleta de culori recomandată invitaților.": "The colour palette suggested to guests.",
  "Mențiune dress code": "Dress code note", "Opțional. Ex: ținută de seară": "Optional. E.g. evening attire",
  "Hotelul recomandat invitaților.": "The hotel recommended to guests.", "Denumire hotel": "Hotel name",
  "Poza de mulțumire": "Thank-you photo", "Apare la finalul invitației, în alb-negru.": "Shown at the end of the invitation, in black and white.",
  "Plicul de deschidere": "Opening envelope", "Arată plicul cu sigiliu la deschiderea invitației": "Show the wax-seal envelope when the invitation opens",
  "Ceremonie": "Ceremony", "Verighete": "Rings", "Cocktail": "Cocktail", "Cină": "Dinner", "Dans": "Dance", "Tort": "Cake", "Toast": "Toast", "Ceas": "Clock",
};

const EN_DAYS: Record<string, string> = { duminică: "Sunday", luni: "Monday", marți: "Tuesday", miercuri: "Wednesday", joi: "Thursday", vineri: "Friday", sâmbătă: "Saturday" };
const EN_MONTHS: Record<string, string> = { ianuarie: "January", februarie: "February", martie: "March", aprilie: "April", mai: "May", iunie: "June", iulie: "July", august: "August", septembrie: "September", octombrie: "October", noiembrie: "November", decembrie: "December" };

const PATTERNS: [RegExp, (...m: string[]) => string][] = [
  [/^✓ Salvat la (\d{1,2}:\d{2})$/, (_, t) => `✓ Saved at ${t}`],
  [/^Vezi galeria \((\d+)\)$/, (_, n) => `View the gallery (${n})`],
  [/^(Duminică|Luni|Marți|Miercuri|Joi|Vineri|Sâmbătă), (\d{1,2}) (ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie) (\d{4})$/, (_, wd, d, m, y) => `${EN_DAYS[wd.toLowerCase()]}, ${EN_MONTHS[m]} ${d}, ${y}`],
  [/^La ora (\d{1,2}:\d{2})$/, (_, t) => `At ${t}`],
  [/^Ora (\d{1,2}:\d{2})$/, (_, t) => `Time ${t}`],
  [/^(\d+) lei$/, (_, n) => `${n} RON`],
  [/^Vezi toate cele (\d+) (?:de )?modele$/, (_, n) => `View all ${n} designs`],
  [/^Masa (\d+)$/, (_, n) => `Table ${n}`],
  [/^Masa (\d+) — (\d+)\/(\d+)$/, (_, n, a, b) => `Table ${n} — ${a}/${b}`],
  [/^(\d+) locuri libere$/, (_, n) => `${n} free seats`],
  [/^(\d+) loc liber$/, (_, n) => `${n} free seat`],
  [/^(\d+) persoane · (.+)$/, (_, n, r) => `${n} guests · ${translate(r) ?? r}`],
  [/^(\d+) persoane$/, (_, n) => `${n} guests`],
  [/^(\d+) invitați$/, (_, n) => `${n} guests`],
  [/^(\d+) zile rămase$/, (_, n) => `${n} days left`],
  [/^Invitațiile mele · (.+) · (\d+ \S+ \d{4})$/, (_, n, d) => `My invitations · ${n} · ${translate(d) ?? d}`],
  [/^"(.+)"$/, (_, q) => { const t = translate(q); return t ? `"${t}"` : `"${q}"`; }],
  [/^Bine ai venit, (.+)$/, (_, n) => `Welcome, ${n}`],
  [/^Cu drag, (.+)$/, (_, n) => `With love, ${n}`],
  [/^(\d+) (Ianuarie|Februarie|Martie|Aprilie|Mai|Iunie|Iulie|August|Septembrie|Octombrie|Noiembrie|Decembrie) (\d{4})$/i,
    (_, d, m, y) => `${MONTHS[m.toLowerCase()]} ${d}, ${y}`],
  [/^Te rugăm să confirmi până la (.+)$/, (_, d) => {
    const clean = d.replace(/\.$/, "");
    return `Please RSVP by ${translate(clean) ?? clean}.`;
  }],
  [/^Mărimea textului din antet · (\d+)%$/, (_, n) => `Cover text size · ${n}%`],
  [/^Pentru modificări, contactați-i pe (.+)\.$/, (_, c) => `To make changes, please contact ${c.replace(/ și /g, " and ")}.`],
  [/^Nunta a avut loc pe (.+)\. Felicitări!$/, (_, d) => `The wedding took place on ${translate(d) ?? d}. Congratulations!`],
  [/^Mai sunt (\d+) (?:de )?zile? până la termenul de confirmare\.$/, (_, n) => `${n} ${Number(n) === 1 ? "day" : "days"} left until the RSVP deadline.`],
  [/^Bine ați venit, (.+)$/, (_, n) => `Welcome, ${n.replace(/ și /g, " and ")}`],
  [/^Ce înseamnă „(.+)”$/, (_, x) => `What “${translate(x) ?? x}” means`],
  [/^(\d+) (?:de )?persoane?$/, (_, n) => `${n} ${Number(n) === 1 ? "person" : "people"}`],
  [/^(\d+) (?:de )?invitați$/, (_, n) => `${n} guests`],
  [/^1 invitat$/, () => "1 guest"],
  [/^(\d+) invitați aleși$/, (_, n) => `${n} guests chosen`],
  [/^Căutare: „(.+)”$/, (_, q) => `Search: “${q}”`],
  [/^(\d+) (?:de )?invitații confirmate$/, (_, n) => `${n} ${Number(n) === 1 ? "invitation" : "invitations"} confirmed`],
  [/^1 invitație confirmată$/, () => "1 invitation confirmed"],
  [/^Folosește poza (\d+)$/, (_, n) => `Use photo ${n}`],
  [/^Până la (\d+) poze \((\d+)\/(\d+)\)\. Pozele se micșorează automat ca invitația să se salveze și să se încarce repede\.$/, (_, a, b, c) => `Up to ${a} photos (${b}/${c}). Photos are resized automatically so the invitation saves and loads quickly.`],
  [/^Invitațiile mele · (.+)$/, (_, n) => `My invitations · ${n}`],
  [/^Invitația (.+)$/, (_, n) => `The ${n} invitation`],
  [/^Vezi demo-ul (.+)$/, (_, n) => `View the ${n} demo`],
  // Last resort: a line made of parts joined by " · " (model · date · state): translate each part.
  [/^.+ · .+$/, (full) => {
    const parts = full.split(" · ");
    const out = parts.map((p) => translate(p));
    return parts.map((p, i) => out[i] ?? p).join(" · ");
  }],
];
const MONTHS: Record<string, string> = { ianuarie: "January", februarie: "February", martie: "March", aprilie: "April", mai: "May", iunie: "June", iulie: "July", august: "August", septembrie: "September", octombrie: "October", noiembrie: "November", decembrie: "December" };

const norm = (s: string) => s.replace(/\s+/g, " ").trim();
const DICT_N = new Map(Object.entries(DICT).map(([k, v]) => [norm(k), v]));

export function translate(s: string): string | undefined {
  const k = norm(s);
  if (!k) return undefined;
  const hit = DICT_N.get(k);
  if (hit) return hit;
  for (const [re, fn] of PATTERNS) {
    const m = k.match(re);
    if (m) return fn(...m);
  }
  return undefined;
}

const ATTRS = ["placeholder", "aria-label", "title", "alt"];
const origText = new WeakMap<Text, string>();
const origAttr = new WeakMap<Element, Record<string, string>>();
const touchedText = new Set<Text>();
const touchedEls = new Set<Element>();
let observer: MutationObserver | null = null;
let current: Lang = "ro";

function doText(node: Text) {
  const p = node.parentElement;
  if (!p || p.closest("script,style,textarea,[data-no-translate]")) return;
  const val = node.nodeValue ?? "";
  const known = origText.get(node);
  // If React changed the node since we translated, treat new value as source.
  const source = known !== undefined && val === translatedOf(known, val) ? known : val;
  const tr = translate(source);
  if (!tr) return;
  origText.set(node, source);
  touchedText.add(node);
  const lead = source.match(/^\s*/)?.[0] ?? "";
  const trail = source.match(/\s*$/)?.[0] ?? "";
  const next = lead + tr + trail;
  if (val !== next) node.nodeValue = next;
}
function translatedOf(src: string, val: string) {
  const tr = translate(src);
  if (!tr) return undefined;
  return (src.match(/^\s*/)?.[0] ?? "") + tr + (src.match(/\s*$/)?.[0] ?? "") === val ? val : undefined;
}

function doEl(el: Element) {
  if (el.closest("[data-no-translate]")) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (!v) continue;
    const saved = origAttr.get(el) ?? {};
    const source = saved[a] !== undefined && translate(saved[a]) === v ? saved[a] : v;
    const tr = translate(source);
    if (!tr) continue;
    saved[a] = source;
    origAttr.set(el, saved);
    touchedEls.add(el);
    if (v !== tr) el.setAttribute(a, tr);
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return doText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  doEl(root as Element);
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null;
  while ((n = tw.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text);
    else doEl(n as Element);
  }
}

function restore() {
  touchedText.forEach((t) => { const o = origText.get(t); if (o !== undefined && t.isConnected) t.nodeValue = o; });
  touchedEls.forEach((el) => { const o = origAttr.get(el); if (o) for (const a in o) el.setAttribute(a, o[a]); });
  touchedText.clear(); touchedEls.clear();
}

export function applyLanguage(lang: Lang) {
  if (typeof document === "undefined") return;
  current = lang;
  document.documentElement.lang = lang;
  observer?.disconnect();
  observer = null;
  if (lang === "ro") { restore(); return; }
  walk(document.body);
  if (document.title) { const t = translate(document.title); if (t) document.title = t; }
  observer = new MutationObserver((muts) => {
    if (current !== "en") return;
    for (const m of muts) {
      if (m.type === "characterData") doText(m.target as Text);
      else if (m.type === "attributes") doEl(m.target as Element);
      else m.addedNodes.forEach(walk);
    }
  });
  observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}

export function getStoredLang(): Lang {
  if (typeof localStorage === "undefined") return "ro";
  return localStorage.getItem(LANG_KEY) === "en" ? "en" : "ro";
}
export function setLanguage(lang: Lang) {
  localStorage.setItem(LANG_KEY, lang);
  applyLanguage(lang);
  window.dispatchEvent(new CustomEvent(LANG_EVENT, { detail: lang }));
}
