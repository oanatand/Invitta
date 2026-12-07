"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSession } from "@/lib/session";

/**
 * A call-to-action that knows who is looking at it. Visitors go to the sign-up page; people who are
 * already signed in skip it and land where the action actually happens:
 * - `member`: signed in, no invitation yet (default: the designs, to pick one)
 * - `withInvite`: signed in and already has an invitation (default: same as `member`)
 */
export function CtaLink({
  children,
  className,
  guest = "/register",
  member = "/modele",
  withInvite,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  guest?: string;
  member?: string;
  withInvite?: string;
  onClick?: () => void;
}) {
  const session = useSession();
  const href = !session ? guest : session.hasInvite ? (withInvite ?? member) : member;
  return (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
