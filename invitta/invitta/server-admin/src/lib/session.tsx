"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef } from "react";
import { api, type ApiUser, type Invitation, type InvitationSummary, type MeResponse } from "./api";
import { isStockHeroImage, startingContent } from "./invitation-content";

/** "Maria & Paul" → starting names for the new invitation; anything else keeps the defaults. */
export function initialContent(accountName: string | undefined, modelSlug?: string) {
  const start = startingContent(modelSlug);
  const parts = (accountName ?? "").split(/\s*(?:&|\bși\b|\bsi\b)\s*/i).map((p) => p.trim());
  if (parts.length !== 2 || !parts[0] || !parts[1]) return start;
  return {
    ...start,
    brideFirst: parts[0],
    groomFirst: parts[1],
    headerReplacement: `${parts[0]} & ${parts[1]}`,
  };
}

export type Session = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  /** True once the couple has picked a model (i.e. has at least one invitation). */
  hasInvite: boolean;
  /** True once the couple has paid (an invoice exists): publishing and RSVP are unlocked. */
  paid: boolean;
  /** The invitation the dashboard works on (the most recently created one). */
  invitation: InvitationSummary | null;
};

export const ME_KEY = ["me"] as const;

function toSession(me: MeResponse | undefined): Session | null {
  if (!me?.user) return null;
  const invitation = me.invitations.at(-1) ?? null;
  return { ...me.user, hasInvite: me.invitations.length > 0, paid: me.paid === true, invitation };
}

/** `loading` is true until the first /auth/me answer arrives (so pages can avoid a signed-out flash). */
export function useSessionState(): { session: Session | null; loading: boolean } {
  const q = useQuery({
    queryKey: ME_KEY,
    queryFn: () => api<MeResponse>("/auth/me"),
    staleTime: 60_000,
  });
  // Memoised: a new object on every render would re-fire any effect that depends on `session`
  // (the profile page's setForm effect looped forever: "Maximum update depth exceeded").
  const session = useMemo(() => toSession(q.data), [q.data]);
  return { session, loading: q.isPending };
}

export function useSession(): Session | null {
  return useSessionState().session;
}

export function useAuthActions() {
  const qc = useQueryClient();
  const router = useRouter();
  const setMe = (me: MeResponse) => qc.setQueryData(ME_KEY, me);

  const login = useMutation({
    mutationFn: (b: { email: string; password: string }) =>
      api<MeResponse>("/auth/login", { body: b }),
    onSuccess: setMe,
  });
  const register = useMutation({
    mutationFn: (b: { name: string; email: string; password: string }) =>
      api<MeResponse>("/auth/register", { body: b }),
    onSuccess: setMe,
  });
  const logout = async () => {
    await api("/auth/logout", { method: "POST", body: {} }).catch(() => {});
    qc.clear();
    qc.setQueryData(ME_KEY, { user: null, invitations: [], paid: false } satisfies MeResponse);
    router.push("/");
  };
  return { login, register, logout };
}

/**
 * Picks a collection model. A couple has one active invitation: the first pick creates it (with the
 * default content), later picks switch its design and keep everything they already wrote.
 */
export function useChooseInvitation() {
  const qc = useQueryClient();
  const session = useSession();
  const existingId = session?.invitation?.id;
  return useMutation({
    mutationFn: async (modelSlug: string) => {
      if (!existingId) {
        return api<{ invitation: Invitation }>("/invitations", {
          body: { modelSlug, content: initialContent(session?.name, modelSlug) },
        });
      }
      // Switching design: keep everything the couple wrote, and if the background is still a stock
      // picture, give them the new design's own cover.
      const { invitation } = await api<{ invitation: Invitation }>(`/invitations/${existingId}`);
      const content = invitation.content ?? {};
      const next = isStockHeroImage(content.heroImage)
        ? { ...content, heroImage: startingContent(modelSlug).heroImage }
        : content;
      return api<{ invitation: Invitation }>(`/invitations/${existingId}`, {
        method: "PATCH",
        body: { modelSlug, content: next },
      });
    },
    onSuccess: async ({ invitation }) => {
      // Put the saved invitation straight into the cache: the editor hydrates from it once, and an
      // older cached copy would be written back by autosave, undoing the new design's cover picture.
      qc.setQueryData(["invitation", invitation.id], invitation);
      await qc.invalidateQueries({ queryKey: ME_KEY });
    },
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (b: { name?: string; email?: string; phone?: string | null }) =>
      api<{ user: ApiUser }>("/me", { method: "PATCH", body: b }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ME_KEY }),
  });
}

/**
 * For the login and sign-up pages: someone who opens them while already signed in is sent on to the
 * app instead of being asked to sign in again. Only the state when the page opened counts, so signing
 * in or registering on the page itself is not interrupted.
 */
export function useRedirectIfSignedIn(to: string) {
  const router = useRouter();
  const { session, loading } = useSessionState();
  const checked = useRef(false);
  useEffect(() => {
    if (loading || checked.current) return;
    checked.current = true;
    if (session) router.replace(to);
  }, [loading, session, router, to]);
}
