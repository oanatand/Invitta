"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { InvitationRenderer } from "@/components/InvitationRenderer";
import { MIDNIGHT_DEMO, MIDNIGHT_SLUG } from "@/lib/invitation-content";
import { useInvitation } from "@/lib/queries";
import { useSessionState } from "@/lib/session";

/** The couple's own, signed-in view of their saved invitation. */
export default function PreviewPage() {
  const { session, loading } = useSessionState();
  const { data: invitation, isPending } = useInvitation(session?.invitation?.id);
  const router = useRouter();
  const noInvitations = !loading && !!session && !session.invitation;
  // Signed in but with nothing left to preview (e.g. every invitation was deleted): back to "Invitațiile mele".
  useEffect(() => {
    if (noInvitations) router.replace("/dashboard/invitatii");
  }, [noInvitations, router]);

  if (loading || noInvitations || (session?.invitation && isPending)) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#fafaf6" }}>
        <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Se încarcă…</p>
      </div>
    );
  }
  // Not signed in, or no invitation yet: show the default model's demo instead of an empty page.
  if (!session?.invitation || !invitation) {
    return <InvitationRenderer content={MIDNIGHT_DEMO} modelSlug={MIDNIGHT_SLUG} backHref="/" />;
  }
  return <InvitationRenderer content={invitation.content} modelSlug={invitation.modelSlug} />;
}
