"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { api, type ApiUser, type Invitation, type InvitationSummary, type MeResponse } from "./api";
import { startingContent } from "./invitation-content";

/** "Maria & Paul" → starting names for the new invitation; anything else keeps the defaults. */
export function initialContent(accountName: string | undefined, modelSlug?: string) {
  const start = startingContent(modelSlug);
  const parts = (accountName ?? "").split(/\s*(?:&|\bși\b|\bsi\b)\s*/i).map((p) => p.trim());
  if (parts.length !== 2 || !parts[0] || !parts[1]) return start;
  return {
    ...start,
    brideFirst: parts[0],
    groomFirst: parts[1],
  };
}

/* The invitation the dashboard works on. A couple can have several; the one they last opened (or created) is remembered in this browser. */
const ACTIVE_KEY = "invitta.activeInvitation";
const activeListeners = new Set<() => void>();
const readActive = () => {
  try {
    return window.localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
};
export function setActiveInvitation(id: string) {
  try {
    window.localStorage.setItem(ACTIVE_KEY, id);
  } catch {}
  activeListeners.forEach((f) => f());
}
function useActiveId(): string | null {
  const subscribe = useCallback((f: () => void) => {
    activeListeners.add(f);
    window.addEventListener("storage", f);
    return () => {
      activeListeners.delete(f);
      window.removeEventListener("storage", f);
    };
  }, []);
  return useSyncExternalStore(subscribe, readActive, () => null);
}

export type Session = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  /** True once the couple has picked a model (i.e. has at least one invitation). */
  hasInvite: boolean;
  /** True once the active invitation is paid: its link and RSVP are unlocked. */
  paid: boolean;
  /** The invitation the dashboard works on (the one last opened, else the most recently created). */
  invitation: InvitationSummary | null;
  /** All the couple's invitations, oldest first. */
  invitations: InvitationSummary[];
};

export const ME_KEY = ["me"] as const;

function toSession(me: MeResponse | undefined, activeId: string | null): Session | null {
  if (!me?.user) return null;
  // Each invitation carries its own paid flag. An older server only sent one for the whole account: honour it, so a
  // paid invitation is never shown as unpaid while the two sides are being updated.
  const invitations = me.invitations.map((i) => ({ ...i, paid: i.paid ?? me.paid === true }));
  const invitation = invitations.find((i) => i.id === activeId) ?? invitations.at(-1) ?? null;
  return { ...me.user, hasInvite: invitations.length > 0, paid: invitation?.paid === true, invitation, invitations };
}

/** `loading` is true until the first /auth/me answer arrives (so pages can avoid a signed-out flash). */
export function useSessionState(): { session: Session | null; loading: boolean; failed: boolean } {
  const q = useQuery({
    queryKey: ME_KEY,
    queryFn: () => api<MeResponse>("/auth/me"),
    staleTime: 60_000,
  });
  // Memoised: a new object on every render would re-fire any effect that depends on `session`
  // (the profile page's setForm effect looped forever: "Maximum update depth exceeded").
  const activeId = useActiveId();
  const session = useMemo(() => toSession(q.data, activeId), [q.data, activeId]);
  // `failed`: the server did not answer properly (not the same as "signed out", which is a normal answer).
  return { session, loading: q.isPending, failed: q.isError };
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
    mutationFn: (b: { name: string; email: string; password: string; acceptTerms: true }) =>
      api<MeResponse>("/auth/register", { body: b }),
    onSuccess: setMe,
  });
  const logout = async () => {
    await api("/auth/logout", { method: "POST", body: {} }).catch(() => {});
    qc.clear();
    qc.setQueryData(ME_KEY, { user: null, invitations: [] } satisfies MeResponse);
    router.push("/");
  };
  return { login, register, logout };
}

/**
 * Picks a collection model. Every pick is a new invitation of its own (with that design's starting
 * content), which becomes the active one; it is paid for separately once the couple has set it up.
 */
export function useChooseInvitation() {
  const qc = useQueryClient();
  const session = useSession();
  return useMutation({
    mutationFn: (modelSlug: string) =>
      api<{ invitation: Invitation }>("/invitations", {
        body: { modelSlug, content: initialContent(session?.name, modelSlug) },
      }),
    onSuccess: async ({ invitation }) => {
      // Put the saved invitation straight into the cache: the editor hydrates from it once.
      qc.setQueryData(["invitation", invitation.id], invitation);
      await qc.invalidateQueries({ queryKey: ME_KEY });
      setActiveInvitation(invitation.id);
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
export function useRedirectIfSignedIn(to: string | (() => string)) {
  const router = useRouter();
  const { session, loading } = useSessionState();
  const checked = useRef(false);
  useEffect(() => {
    if (loading || checked.current) return;
    checked.current = true;
    if (session) router.replace(typeof to === "function" ? to() : to);
  }, [loading, session, router, to]);
}

/**
 * Where to go after signing in: the page the visitor was trying to open (`?next=/dashboard/rsvp`, e.g. from the
 * link in the "a guest answered" email), but only pages of this site's dashboard.
 */
export function afterLoginPath(fallback = "/dashboard/invitatii"): string {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && /^\/dashboard(\/[\w-]*)*$/.test(next) ? next : fallback;
}
