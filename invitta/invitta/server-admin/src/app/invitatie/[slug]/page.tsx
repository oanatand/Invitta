import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { isDemoSlug } from "@/lib/demos";
import { DESIGN_DEMOS } from "@/lib/invitation-content";

const SERVER_APP_URL = process.env.SERVER_APP_URL ?? "http://localhost:4000";

type Props = { params: Promise<{ slug: string }> };
type PublicInvitation = { slug: string; modelSlug: string; content: Record<string, any> };

/** Guests open this page without an account; it is rendered on the server so link previews work. */
async function loadInvitation(slug: string): Promise<PublicInvitation | null> {
  try {
    const res = await fetch(`${SERVER_APP_URL}/api/public/invitations/${encodeURIComponent(slug)}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()).invitation as PublicInvitation;
  } catch {
    return null;
  }
}

/** The address this request came in on, so the preview picture link is absolute (link previews need that). */
async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const demo = isDemoSlug(slug);
  const inv = demo ? null : await loadInvitation(slug);
  if (!demo && !inv) return { title: "Invitația nu a fost găsită" };

  const content: Record<string, any> = inv?.content ?? DESIGN_DEMOS[slug] ?? {};
  const couple = [content.brideFirst, content.groomFirst].filter(Boolean).join(" & ");
  const title = demo ? "Invitație demo" : couple ? `${couple} — Invitație` : "Invitație";
  const description = content.heroIntro || "Sunteți invitați la nunta noastră.";
  const origin = await siteOrigin();
  const image = { url: `${origin}/invitatie/${encodeURIComponent(slug)}/og`, width: 1200, height: 630, alt: couple || "Invitație de nuntă" };
  return {
    title,
    description,
    openGraph: { title: couple || title, description, type: "website", url: `${origin}/invitatie/${encodeURIComponent(slug)}`, images: [image] },
    twitter: { card: "summary_large_image", title: couple || title, description, images: [image.url] },
  };
}

export default async function InvitationPage({ params }: Props) {
  const { slug } = await params;
  if (DESIGN_DEMOS[slug]) {
    return <InvitationRenderer content={DESIGN_DEMOS[slug]} modelSlug={slug} backHref="/" />;
  }
  const inv = await loadInvitation(slug);
  if (!inv) notFound();
  return <InvitationRenderer content={inv.content} slug={inv.slug} modelSlug={inv.modelSlug} />;
}
