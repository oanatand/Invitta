/**
 * Who is behind the service. These details appear in the Terms, the Privacy Policy and the Cookie page.
 * Fill them in ONCE here (replace every "[...]"); the legal pages pick them up.
 */
export const COMPANY = {
  /** Legal name, e.g. "Invitta Digital S.R.L." */
  name: "[Denumirea firmei]",
  /** Tax ID (CUI / CIF), e.g. "RO12345678" */
  taxId: "[CUI]",
  /** Trade register number, e.g. "J40/1234/2026" */
  registration: "[Nr. Registrul Comerțului]",
  /** Registered office */
  address: "[Adresa sediului]",
  /** Where people write about their data and their account. */
  email: "invitta@gmail.com",
  phone: "[telefon]",
  /** The public address of the site shown in the texts. */
  site: "invitta.ro",
} as const;

/** When the legal texts were last changed (shown at the top of each page). */
export const LEGAL_UPDATED = "8 decembrie 2026";
