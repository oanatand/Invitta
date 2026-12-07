import { MODEL_IMAGES } from "@/lib/assets";
import { DESIGN_DEMOS } from "@/lib/invitation-content";

const SERVER_APP_URL = process.env.SERVER_APP_URL ?? "http://localhost:4000";

/**
 * The picture that appears when the invitation link is pasted into WhatsApp, Teams, Messenger, iMessage…
 * It is the couple's cover photo. Photos they uploaded are stored inside the invitation, so they are
 * served from here (link previews need a real image address, not embedded data).
 */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let hero = "";
  let modelSlug = "";
  if (DESIGN_DEMOS[slug]) {
    modelSlug = slug;
    hero = DESIGN_DEMOS[slug].heroImage;
  } else {
    try {
      const res = await fetch(`${SERVER_APP_URL}/api/public/invitations/${encodeURIComponent(slug)}`, { cache: "no-store" });
      if (res.ok) {
        const inv = (await res.json()).invitation as { modelSlug: string; content: Record<string, any> };
        modelSlug = inv.modelSlug;
        hero = typeof inv.content?.heroImage === "string" ? inv.content.heroImage : "";
      }
    } catch {}
  }
  if (!hero) hero = MODEL_IMAGES[modelSlug] ?? "";
  if (!hero) return new Response("Not found", { status: 404 });

  const headers = (type: string) => ({ "content-type": type, "cache-control": "public, max-age=300, s-maxage=300" });

  const data = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(hero);
  if (data) return new Response(Buffer.from(data[2], "base64"), { headers: headers(data[1]) });

  // A picture of the site itself (/images/...) or an external link: fetch it and pass it on.
  try {
    const src = hero.startsWith("/") ? new URL(hero, req.url).toString() : hero;
    const img = await fetch(src);
    if (!img.ok) return new Response("Not found", { status: 404 });
    return new Response(await img.arrayBuffer(), { headers: headers(img.headers.get("content-type") ?? "image/jpeg") });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
