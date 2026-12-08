import type { Metadata } from "next";
import { LegalShell, H2, P, UL } from "@/components/LegalShell";
import { COMPANY } from "@/lib/company";
import { TERMS_EN } from "@/components/legal-en";

export const metadata: Metadata = { title: "Termeni și condiții" };

export default function Terms() {
  return (
    <LegalShell
      en={TERMS_EN}
      title="Termeni și condiții"
      intro={`Acești termeni se aplică folosirii serviciului ${COMPANY.site} (numit „Invitta”), prin care creezi invitații de nuntă online, le trimiți invitaților și primești confirmările lor. Te rugăm să îi citești înainte de a-ți crea un cont.`}
    >
      <H2>1. Cine suntem</H2>
      <P>
        Serviciul este oferit de {COMPANY.name}, CUI {COMPANY.taxId}, înregistrată la Registrul Comerțului cu numărul {COMPANY.registration},
        cu sediul în {COMPANY.address}. Ne poți scrie la {COMPANY.email}.
      </P>

      <H2>2. Ce oferim</H2>
      <P>
        Poți alege un model de invitație, o poți personaliza (nume, dată, locații, program, poze, texte), poți trimite invitaților un link,
        poți primi confirmările de prezență și poți organiza mesele. Modelele, imaginile din galerie și textele-exemplu sunt puse la dispoziție
        doar pentru a fi folosite în invitațiile tale, nu pentru a fi copiate, revândute sau redistribuite separat.
      </P>

      <H2>3. Contul tău</H2>
      <UL>
        <li>Ca să folosești serviciul îți creezi un cont cu numele, adresa de email și o parolă. Trebuie să ai cel puțin 18 ani.</li>
        <li>Datele pe care le dai trebuie să fie corecte. Ești responsabil(ă) pentru păstrarea parolei și pentru tot ce se întâmplă în contul tău.</li>
        <li>Poți avea mai multe invitații în același cont. Fiecare invitație se plătește separat.</li>
        <li>Îți poți șterge oricând invitațiile din contul tău. Dacă vrei să ștergem și contul, scrie-ne la {COMPANY.email}.</li>
      </UL>

      <H2>4. Prețul și plata</H2>
      <UL>
        <li>Pachetul costă 199 lei pentru o invitație, plată unică, fără abonament. Prețul include taxele aplicabile. Prețul afișat în momentul plății este cel valabil.</li>
        <li>Poți crea și configura o invitație înainte să plătești. Linkul pentru invitați și primirea confirmărilor se activează după plată.</li>
        <li>Pentru fiecare plată primești o factură în contul tău, la secțiunea „Facturile mele”.</li>
        <li>Plata se procesează prin furnizori autorizați de servicii de plată. Noi nu vedem și nu păstrăm datele cardului tău.</li>
      </UL>

      <H2>5. Dreptul de retragere și returnarea banilor</H2>
      <P>
        Invitația este un serviciu digital care se activează imediat după plată. Prin plată, ceri expres activarea imediată și ești de acord că,
        după ce serviciul a fost furnizat integral, nu mai poți renunța la contract în termenul de 14 zile, conform legislației privind
        contractele la distanță. Dacă serviciul nu funcționează conform descrierii, scrie-ne la {COMPANY.email} și rezolvăm problema sau, dacă nu
        este posibil, îți returnăm suma.
      </P>
      <P>Dacă ștergi o invitație plătită, linkul trimis invitaților nu va mai funcționa, iar suma plătită nu se returnează.</P>

      <H2>6. Ce conținut poți încărca</H2>
      <UL>
        <li>Ești responsabil(ă) pentru textele și pozele pe care le pui în invitație. Încarci doar conținut pe care ai dreptul să îl folosești (de exemplu poze făcute de tine sau pentru care ai acordul fotografului și al persoanelor din imagini).</li>
        <li>Nu ai voie să încarci conținut ilegal, care încalcă drepturile altora, care jignește, discriminează sau este înșelător.</li>
        <li>Rămâi titularul conținutului tău. Ne dai dreptul să îl stocăm și să îl afișăm exclusiv ca să îți oferim serviciul (de exemplu invitaților tăi și în previzualizarea linkului).</li>
        <li>Putem șterge sau ascunde conținutul care încalcă acești termeni, după ce te anunțăm, dacă situația permite.</li>
      </UL>

      <H2>7. Datele invitaților tăi</H2>
      <P>
        Când un invitat răspunde la invitația ta, datele lui (nume, număr de persoane, meniu, mesaj) sunt datele tale de organizator. Le folosim doar
        ca să le afișăm și să îți trimitem notificări, conform Politicii de confidențialitate. Te rugăm să folosești aceste date doar pentru
        organizarea evenimentului.
      </P>

      <H2>8. Disponibilitatea serviciului</H2>
      <P>
        Depunem eforturi ca serviciul să funcționeze fără întreruperi, dar nu putem garanta că va fi disponibil permanent sau fără erori. Pot exista
        opriri pentru mentenanță sau din cauze care nu depind de noi (de exemplu probleme ale furnizorilor de internet sau de găzduire). Îți recomandăm
        să verifici invitația și linkul cu mult înainte de eveniment.
      </P>

      <H2>9. Răspunderea noastră</H2>
      <P>
        Răspundem pentru prejudiciile cauzate din vina noastră, în limitele legii. Nu răspundem pentru pierderi indirecte, pentru invitațiile
        trimise la adrese greșite sau pentru conținutul introdus de utilizatori. Nimic din acești termeni nu limitează drepturile pe care ți le
        dă legea ca persoană consumatoare.
      </P>

      <H2>10. Proprietate intelectuală</H2>
      <P>
        Designurile, codul, textele și ilustrațiile serviciului aparțin {COMPANY.name} sau partenerilor noștri și sunt protejate de lege. Primești
        dreptul de a le folosi în invitațiile tale pe durata serviciului, dar nu de a le copia sau revinde.
      </P>

      <H2>11. Modificări</H2>
      <P>
        Putem actualiza acești termeni. Data ultimei actualizări este afișată sus. Dacă schimbările sunt importante, te anunțăm prin email sau în
        aplicație. Continuarea folosirii serviciului după o schimbare înseamnă că o accepți.
      </P>

      <H2>12. Soluționarea problemelor și legea aplicabilă</H2>
      <P>
        Mai întâi încearcă să ne scrii la {COMPANY.email}, ca să rezolvăm situația amiabil. Ca persoană consumatoare, poți apela și la Autoritatea
        Națională pentru Protecția Consumatorilor (anpc.ro) sau la platforma europeană de soluționare online a litigiilor
        (ec.europa.eu/consumers/odr). Acești termeni sunt guvernați de legea română, iar litigiile se soluționează de instanțele competente din România.
      </P>
    </LegalShell>
  );
}
