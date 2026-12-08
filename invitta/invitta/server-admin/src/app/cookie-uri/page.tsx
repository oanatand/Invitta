import type { Metadata } from "next";
import { LegalShell, H2, P, UL } from "@/components/LegalShell";
import { COMPANY } from "@/lib/company";
import { COOKIES_EN } from "@/components/legal-en";

export const metadata: Metadata = { title: "Cookie-uri" };

export default function Cookies() {
  return (
    <LegalShell
      en={COOKIES_EN}
      title="Cookie-uri și stocare locală"
      intro="Cookie-urile sunt fișiere mici pe care un site le salvează în browserul tău. Aici îți spunem exact ce salvăm noi."
    >
      <H2>Ce folosim</H2>
      <P>Folosim doar elemente strict necesare funcționării serviciului. Pentru ele nu este nevoie de consimțământ, dar te informăm.</P>
      <UL>
        <li>
          <strong>invitta_session</strong> (cookie): te ține autentificat(ă) după ce te loghezi. Este securizat (HttpOnly) și expiră după 30 de zile
          sau când te deconectezi.
        </li>
        <li>
          <strong>Limba și alegerile tale</strong> (stocare locală în browser): limba aleasă pentru site, invitația cu care lucrezi în cont și
          faptul că ai văzut această informare.
        </li>
      </UL>

      <H2>Ce nu folosim</H2>
      <P>
        Nu folosim cookie-uri de reclamă, de urmărire între site-uri sau de statistică. Dacă vom adăuga în viitor astfel de instrumente, îți vom
        cere acordul înainte să le pornim și vom actualiza această pagină.
      </P>

      <H2>Servicii externe</H2>
      <P>
        Unele părți ale site-ului încarcă resurse de la Google: fonturile și, acolo unde le folosești, căutarea de locații și hărțile din
        invitație. Când se încarcă, Google poate primi adresa ta IP și date despre browser, conform propriei politici de confidențialitate.
      </P>

      <H2>Cum le ștergi sau le blochezi</H2>
      <P>
        Poți șterge cookie-urile și datele site-ului din setările browserului. Dacă blochezi cookie-ul de autentificare, nu te vei putea loga.
      </P>

      <H2>Întrebări</H2>
      <P>Scrie-ne la {COMPANY.email}. Mai multe despre datele tale găsești în Politica de confidențialitate.</P>
    </LegalShell>
  );
}
