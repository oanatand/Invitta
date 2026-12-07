import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { createResetToken } from "@/lib/auth";
import { json, parseBody, route } from "@/lib/http";
import { sendMail } from "@/lib/mailer";
import { publicBaseUrl } from "@/lib/url";

const Body = z.object({ email: z.string().trim().toLowerCase().email().max(254) });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Always answers 200 with the same message, whether the email has an account or not, so the form
 * cannot be used to find out who is registered.
 */
export const POST = route(async (req) => {
  const { email } = await parseBody(req, Body);
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (user) {
    const token = await createResetToken(user);
    const link = `${publicBaseUrl(req)}/reset-password?token=${encodeURIComponent(token)}`;
    try {
      await sendMail({
        to: user.email,
        subject: "Resetează parola Invitta",
        text: [
          `Salut${user.name ? `, ${user.name}` : ""}!`,
          "",
          "Am primit o cerere de resetare a parolei. Alege o parolă nouă aici (linkul este valabil 1 oră):",
          link,
          "",
          "Dacă nu ai cerut tu acest lucru, ignoră mesajul: parola ta rămâne neschimbată.",
        ].join("\n"),
        html: `<div style="font-family:Georgia,serif;max-width:520px;margin:auto;color:#1a1a1a">
<h2 style="font-weight:normal">Resetează parola</h2>
<p>Salut${user.name ? `, ${esc(user.name)}` : ""}! Am primit o cerere de resetare a parolei. Linkul este valabil 1 oră.</p>
<p><a href="${esc(link)}" style="display:inline-block;background:#1a1a1a;color:#fff;padding:12px 22px;text-decoration:none">Alege o parolă nouă</a></p>
<p style="color:#666;font-size:13px">Dacă nu ai cerut tu acest lucru, ignoră mesajul: parola ta rămâne neschimbată.</p></div>`,
      });
    } catch (e) {
      console.error("[forgot-password] email failed", e);
    }
  }
  return json({ ok: true });
});
