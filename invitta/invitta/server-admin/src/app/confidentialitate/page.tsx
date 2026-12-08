import type { Metadata } from "next";
import Link from "next/link";
import { LegalShell, H2, P, UL } from "@/components/LegalShell";
import { COMPANY } from "@/lib/company";
import { PRIVACY_EN } from "@/components/legal-en";

export const metadata: Metadata = { title: "Politica de confidențialitate" };

export default function Privacy() {
  return (
    <LegalShell
      en={PRIVACY_EN}
      title="Politica de confidențialitate"
      intro="Aici explicăm ce date personale colectăm, de ce, cât timp le păstrăm și ce drepturi ai, conform Regulamentului (UE) 2016/679 (GDPR) și legislației din România."
    >
      <H2>1. Cine răspunde de datele tale</H2>
      <P>
        Operatorul datelor din contul tău este {COMPANY.name}, CUI {COMPANY.taxId}, cu sediul în {COMPANY.address}. Contact pentru orice
        întrebare despre date: {COMPANY.email}.
      </P>
      <P>
        Pentru datele invitaților tăi (cei care răspund la invitație), tu ești cel care decide de ce și cum sunt folosite, iar noi le prelucrăm
        în numele tău, doar ca să îți oferim serviciul.
      </P>

      <H2>2. Ce date colectăm și de ce</H2>
      <UL>
        <li>
          <strong>Datele contului:</strong> nume, adresă de email, număr de telefon (opțional) și parola, pe care o păstrăm doar sub formă
          criptată (hash). Le folosim ca să te autentificăm și să îți oferim serviciul. Temei: executarea contractului.
        </li>
        <li>
          <strong>Conținutul invitației:</strong> numele mirilor, data, locațiile, programul, textele și pozele pe care le încarci sau le alegi.
          Le afișăm invitaților tăi prin linkul invitației. Temei: executarea contractului.
        </li>
        <li>
          <strong>Răspunsurile invitaților:</strong> numele, numărul de persoane, meniul ales și mesajul trimis, plus lista de invitați și
          aranjarea la mese pe care o creezi tu. Le afișăm doar ție și le folosim ca să îți trimitem notificări. Temei: executarea contractului
          cu tine.
        </li>
        <li>
          <strong>Facturare:</strong> numele și emailul de pe cont, suma, data și numărul facturii. Le păstrăm cât cere legea contabilă.
          Temei: obligație legală.
        </li>
        <li>
          <strong>Emailuri de serviciu:</strong> resetarea parolei și notificarea când un invitat răspunde. Sunt mesaje necesare serviciului,
          nu reclame. Temei: executarea contractului.
        </li>
        <li>
          <strong>Date tehnice:</strong> adresa IP și informații despre browser, înregistrate de serverele pe care rulează serviciul, pentru
          securitate și depanare. Temei: interesul nostru legitim de a menține serviciul sigur.
        </li>
      </UL>
      <P>Nu vindem datele tale și nu le folosim pentru reclame. Nu facem profilări automate.</P>

      <H2>3. Cine mai primește datele</H2>
      <P>Folosim furnizori care ne ajută să oferim serviciul și care prelucrează datele doar la cererea noastră:</P>
      <UL>
        <li>servicii de găzduire și bază de date (Vercel, Supabase);</li>
        <li>serviciul de email prin care trimitem mesajele de serviciu (Google / Gmail);</li>
        <li>furnizorul de plăți, la care ajung datele cardului. Nu le vedem și nu le păstrăm noi;</li>
        <li>Google Maps, pentru căutarea locațiilor și hărțile din invitație;</li>
        <li>Google Fonts, pentru fonturile afișate pe site.</li>
      </UL>
      <P>
        Unii dintre acești furnizori pot prelucra date în afara Spațiului Economic European. În acest caz, transferul se face cu garanțiile
        prevăzute de GDPR (de exemplu clauze contractuale standard). Datele pot fi comunicate autorităților doar când legea o cere.
      </P>

      <H2>4. Cât timp păstrăm datele</H2>
      <UL>
        <li>Datele contului și ale invitațiilor, cât timp ai contul. Când ștergi o invitație, dispar odată cu ea și răspunsurile invitaților.</li>
        <li>Facturile, cât timp cere legea (de regulă 10 ani).</li>
        <li>Datele tehnice din jurnalele serverelor, pentru o perioadă scurtă, stabilită de furnizorii de găzduire.</li>
        <li>Dacă ne ceri să ștergem contul, îl ștergem în maximum 30 de zile, cu excepția datelor pe care legea ne obligă să le păstrăm.</li>
      </UL>

      <H2>5. Drepturile tale</H2>
      <P>Ai dreptul:</P>
      <UL>
        <li>de acces la datele tale și de a primi o copie;</li>
        <li>de rectificare a datelor greșite (poți modifica o parte direct din contul tău, la „Profil”);</li>
        <li>de ștergere („dreptul de a fi uitat”);</li>
        <li>de restricționare a prelucrării și de opoziție, în cazurile prevăzute de lege;</li>
        <li>la portabilitatea datelor;</li>
        <li>de a-ți retrage oricând consimțământul, acolo unde prelucrarea se bazează pe el.</li>
      </UL>
      <P>
        Ca să îți exerciți drepturile, scrie-ne la {COMPANY.email}. Îți răspundem în cel mult 30 de zile. Ai și dreptul de a depune o plângere
        la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal (ANSPDCP), pe dataprotection.ro.
      </P>

      <H2>6. Invitații tăi</H2>
      <P>
        Dacă ești organizatorul, ai grijă să folosești datele invitaților doar pentru eveniment. Invitații pot cere ștergerea răspunsului lor.
        În acest caz, te rugăm să ne scrii sau să ștergi tu răspunsul din secțiunea RSVP a contului.
      </P>

      <H2>7. Securitatea datelor</H2>
      <P>
        Parolele sunt păstrate criptat, conexiunea cu serviciul este securizată (HTTPS), iar accesul la date este limitat. Nicio metodă nu este
        sută la sută sigură, dar luăm măsuri tehnice și organizatorii potrivite și te anunțăm dacă apare un incident care îți afectează datele.
      </P>

      <H2>8. Cookie-uri</H2>
      <P>
        Folosim doar cookie-uri necesare funcționării serviciului. Detalii găsești în pagina <Link href="/cookie-uri" className="underline underline-offset-4">Cookie-uri</Link>.
      </P>

      <H2>9. Modificări</H2>
      <P>Putem actualiza această politică. Data ultimei actualizări este afișată sus, iar schimbările importante ți le comunicăm prin email sau în aplicație.</P>
    </LegalShell>
  );
}
