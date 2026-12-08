import Link from "next/link";
import { H2, P, UL } from "@/components/LegalShell";
import { COMPANY } from "@/lib/company";

/** English versions of the legal texts, shown when the visitor switches the site to English. */

export const TERMS_EN = {
  title: "Terms and conditions",
  intro: `These terms apply to your use of the ${COMPANY.site} service (“Invitta”), where you create online wedding invitations, send them to your guests and receive their RSVPs. Please read them before creating an account.`,
  body: (
    <>
      <H2>1. Who we are</H2>
      <P>
        The service is provided by {COMPANY.name}, tax ID {COMPANY.taxId}, registered with the Trade Register under number {COMPANY.registration},
        with its registered office at {COMPANY.address}. You can write to us at {COMPANY.email}.
      </P>

      <H2>2. What we offer</H2>
      <P>
        You can choose an invitation model, customise it (names, date, venues, schedule, photos, texts), send your guests a link, receive
        attendance confirmations and plan your tables. The models, gallery images and sample texts are provided only to be used in your own
        invitations, not to be copied, resold or redistributed separately.
      </P>

      <H2>3. Your account</H2>
      <UL>
        <li>To use the service you create an account with your name, email address and a password. You must be at least 18 years old.</li>
        <li>The details you give must be accurate. You are responsible for keeping your password safe and for everything that happens in your account.</li>
        <li>You can have several invitations in the same account. Each invitation is paid for separately.</li>
        <li>You can delete your invitations from your account at any time. If you also want us to delete your account, write to us at {COMPANY.email}.</li>
      </UL>

      <H2>4. Price and payment</H2>
      <UL>
        <li>The package costs 199 lei per invitation, a one-time payment with no subscription. The price includes applicable taxes. The price shown at the time of payment is the one that applies.</li>
        <li>You can create and set up an invitation before you pay. The guest link and the receiving of RSVPs are activated after payment.</li>
        <li>For every payment you receive an invoice in your account, under “My invoices”.</li>
        <li>Payments are processed by authorised payment service providers. We do not see or store your card details.</li>
      </UL>

      <H2>5. Right of withdrawal and refunds</H2>
      <P>
        The invitation is a digital service that is activated immediately after payment. By paying, you expressly request immediate activation
        and agree that, once the service has been fully provided, you can no longer withdraw from the contract within the 14-day period,
        under the legislation on distance contracts. If the service does not work as described, write to us at {COMPANY.email} and we will
        fix the problem or, if that is not possible, refund the amount.
      </P>
      <P>If you delete a paid invitation, the link sent to your guests will stop working and the amount paid is not refunded.</P>

      <H2>6. What content you can upload</H2>
      <UL>
        <li>You are responsible for the texts and photos you put in the invitation. Upload only content you have the right to use (for example photos you took yourself or ones for which you have the consent of the photographer and of the people in the pictures).</li>
        <li>You may not upload content that is illegal, infringes the rights of others, or is offensive, discriminatory or misleading.</li>
        <li>You remain the owner of your content. You give us the right to store and display it solely to provide you with the service (for example to your guests and in the link preview).</li>
        <li>We may delete or hide content that breaches these terms, after notifying you where the situation allows.</li>
      </UL>

      <H2>7. Your guests’ data</H2>
      <P>
        When a guest replies to your invitation, their data (name, number of people, menu, message) is your data as the organiser. We use it only
        to display it and to send you notifications, in line with the Privacy Policy. Please use this data only to organise the event.
      </P>

      <H2>8. Availability of the service</H2>
      <P>
        We work to keep the service running without interruption, but we cannot guarantee that it will always be available or error-free.
        There may be stoppages for maintenance or for reasons beyond our control (for example problems with internet or hosting providers).
        We recommend checking your invitation and its link well before the event.
      </P>

      <H2>9. Our liability</H2>
      <P>
        We are liable for damage caused by our fault, within the limits of the law. We are not liable for indirect losses, for invitations sent
        to wrong addresses or for content entered by users. Nothing in these terms limits the rights the law gives you as a consumer.
      </P>

      <H2>10. Intellectual property</H2>
      <P>
        The designs, code, texts and illustrations of the service belong to {COMPANY.name} or our partners and are protected by law. You receive
        the right to use them in your invitations for the duration of the service, but not to copy or resell them.
      </P>

      <H2>11. Changes</H2>
      <P>
        We may update these terms. The date of the last update is shown at the top. If the changes are significant, we will let you know by
        email or in the app. Continuing to use the service after a change means you accept it.
      </P>

      <H2>12. Resolving problems and applicable law</H2>
      <P>
        Please first write to us at {COMPANY.email} so we can settle the matter amicably. As a consumer, you can also contact the National
        Authority for Consumer Protection (anpc.ro) or the European online dispute resolution platform (ec.europa.eu/consumers/odr). These
        terms are governed by Romanian law, and disputes are settled by the competent courts in Romania.
      </P>
    </>
  ),
};

export const PRIVACY_EN = {
  title: "Privacy policy",
  intro: "Here we explain what personal data we collect, why, how long we keep it and what rights you have, under Regulation (EU) 2016/679 (GDPR) and Romanian law.",
  body: (
    <>
      <H2>1. Who is responsible for your data</H2>
      <P>
        The controller of the data in your account is {COMPANY.name}, tax ID {COMPANY.taxId}, with its registered office at {COMPANY.address}.
        Contact for any question about data: {COMPANY.email}.
      </P>
      <P>
        For your guests’ data (the people who reply to the invitation), you decide why and how it is used, and we process it on your behalf,
        only to provide you with the service.
      </P>

      <H2>2. What data we collect and why</H2>
      <UL>
        <li>
          <strong>Account data:</strong> name, email address, phone number (optional) and password, which we keep only in encrypted form
          (hash). We use them to authenticate you and provide the service. Legal basis: performance of the contract.
        </li>
        <li>
          <strong>Invitation content:</strong> the couple’s names, date, venues, schedule, and the texts and photos you upload or choose.
          We show them to your guests through the invitation link. Legal basis: performance of the contract.
        </li>
        <li>
          <strong>Guest replies:</strong> name, number of people, chosen menu and message sent, plus the guest list and table arrangement you
          create. We show them only to you and use them to send you notifications. Legal basis: performance of the contract with you.
        </li>
        <li>
          <strong>Billing:</strong> the name and email on the account, the amount, date and invoice number. We keep them as long as accounting
          law requires. Legal basis: legal obligation.
        </li>
        <li>
          <strong>Service emails:</strong> password reset and the notification when a guest replies. These are messages needed for the service,
          not advertising. Legal basis: performance of the contract.
        </li>
        <li>
          <strong>Technical data:</strong> IP address and browser information, recorded by the servers the service runs on, for security and
          troubleshooting. Legal basis: our legitimate interest in keeping the service secure.
        </li>
      </UL>
      <P>We do not sell your data and do not use it for advertising. We do not carry out automated profiling.</P>

      <H2>3. Who else receives the data</H2>
      <P>We use providers that help us deliver the service and that process data only on our instructions:</P>
      <UL>
        <li>hosting and database services (Vercel, Supabase);</li>
        <li>the email service we use to send service messages (Google / Gmail);</li>
        <li>the payment provider, which receives your card details. We do not see or store them;</li>
        <li>Google Maps, for venue search and the maps in the invitation;</li>
        <li>Google Fonts, for the fonts shown on the site.</li>
      </UL>
      <P>
        Some of these providers may process data outside the European Economic Area. In that case, the transfer is made with the safeguards
        required by the GDPR (for example standard contractual clauses). Data may be disclosed to authorities only when the law requires it.
      </P>

      <H2>4. How long we keep the data</H2>
      <UL>
        <li>Account and invitation data, for as long as you have the account. When you delete an invitation, the guests’ replies disappear with it.</li>
        <li>Invoices, for as long as the law requires (usually 10 years).</li>
        <li>Technical data in the server logs, for a short period set by the hosting providers.</li>
        <li>If you ask us to delete your account, we delete it within 30 days at most, except for data we are legally required to keep.</li>
      </UL>

      <H2>5. Your rights</H2>
      <P>You have the right:</P>
      <UL>
        <li>to access your data and receive a copy;</li>
        <li>to rectify incorrect data (you can change some of it directly in your account, under “Profile”);</li>
        <li>to erasure (“the right to be forgotten”);</li>
        <li>to restrict processing and to object, in the cases provided by law;</li>
        <li>to data portability;</li>
        <li>to withdraw your consent at any time, where processing is based on it.</li>
      </UL>
      <P>
        To exercise your rights, write to us at {COMPANY.email}. We will reply within 30 days at most. You also have the right to lodge a
        complaint with the National Supervisory Authority for Personal Data Processing (ANSPDCP), at dataprotection.ro.
      </P>

      <H2>6. Your guests</H2>
      <P>
        If you are the organiser, take care to use your guests’ data only for the event. Guests may ask for their reply to be deleted. In that
        case, please write to us or delete the reply yourself from the RSVP section of your account.
      </P>

      <H2>7. Data security</H2>
      <P>
        Passwords are stored encrypted, the connection to the service is secured (HTTPS) and access to data is limited. No method is one hundred
        percent secure, but we take appropriate technical and organisational measures and will tell you if an incident affecting your data occurs.
      </P>

      <H2>8. Cookies</H2>
      <P>
        We use only the cookies needed for the service to work. You can find details on the <Link href="/cookie-uri" className="underline underline-offset-4">Cookies</Link> page.
      </P>

      <H2>9. Changes</H2>
      <P>We may update this policy. The date of the last update is shown at the top, and we will communicate important changes by email or in the app.</P>
    </>
  ),
};

export const COOKIES_EN = {
  title: "Cookies and local storage",
  intro: "Cookies are small files that a website saves in your browser. Here we tell you exactly what we save.",
  body: (
    <>
      <H2>What we use</H2>
      <P>We use only items that are strictly necessary for the service to work. They do not require consent, but we keep you informed.</P>
      <UL>
        <li>
          <strong>invitta_session</strong> (cookie): keeps you signed in after you log in. It is secure (HttpOnly) and expires after 30 days
          or when you log out.
        </li>
        <li>
          <strong>Your language and choices</strong> (local storage in the browser): the language chosen for the site, the invitation you are
          working on in your account, and the fact that you have seen this notice.
        </li>
      </UL>

      <H2>What we do not use</H2>
      <P>
        We do not use advertising cookies, cross-site tracking or analytics. If we add such tools in the future, we will ask for your consent
        before switching them on and will update this page.
      </P>

      <H2>External services</H2>
      <P>
        Some parts of the site load resources from Google: the fonts and, where you use them, the venue search and the maps in the invitation.
        When they load, Google may receive your IP address and browser data, under its own privacy policy.
      </P>

      <H2>How to delete or block them</H2>
      <P>
        You can delete cookies and site data from your browser settings. If you block the sign-in cookie, you will not be able to log in.
      </P>

      <H2>Questions</H2>
      <P>Write to us at {COMPANY.email}. You can find more about your data in the Privacy Policy.</P>
    </>
  ),
};
