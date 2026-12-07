import nodemailer, { type Transporter } from "nodemailer";

/**
 * Outgoing email. Two ways to configure it in .env (Gmail is the simplest):
 *   Gmail:  GMAIL_USER (the sending address) + GMAIL_APP_PASSWORD (a 16-character "app password"; needs 2-step verification)
 *   Any SMTP provider (Brevo, Mailgun, SES…): SMTP_HOST, SMTP_PORT (587 default), SMTP_USER, SMTP_PASS
 * Optional MAIL_FROM sets the sender name ("Invitta <adresa@gmail.com>"). One sending account serves every user:
 * the mails go TO the account holder (password reset, guest answers).
 * With neither configured nothing is sent: the message is printed in the server console instead, so the
 * features can be tried locally.
 */
let transport: Transporter | null = null;

const gmail = () => ({ user: process.env.GMAIL_USER?.trim(), pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "") });
export const mailConfigured = () => Boolean(process.env.SMTP_HOST || (gmail().user && gmail().pass));

function getTransport(): Transporter {
  if (!transport && !process.env.SMTP_HOST) {
    const { user, pass } = gmail();
    transport = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });
  }
  if (!transport) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
  }
  return transport;
}

export type Mail = { to: string; subject: string; text: string; html: string };

export async function sendMail(mail: Mail): Promise<void> {
  if (!mailConfigured()) {
    console.log(`[mail:not-sent] No email account is set (GMAIL_USER/GMAIL_APP_PASSWORD or SMTP_HOST). Would have sent to ${mail.to}:\n${mail.subject}\n\n${mail.text}\n`);
    return;
  }
  await getTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.GMAIL_USER || process.env.SMTP_USER,
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });
}
