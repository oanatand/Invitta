"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { AuthShell } from "@/components/AuthShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const send = useMutation({ mutationFn: (b: { email: string }) => api<{ ok: true }>("/auth/forgot", { body: b }) });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    send.mutate({ email });
  };

  return (
    <AuthShell eyebrow="Ți-ai uitat parola?" title="Resetare parolă">
      {send.isSuccess ? (
        <div className="mt-10 space-y-6">
          <Alert>
            <AlertDescription>
              Dacă există un cont cu această adresă, am trimis un email cu linkul de resetare. Linkul este valabil 1 oră.
            </AlertDescription>
          </Alert>
          <Link href="/login" className="block text-center text-sm text-foreground underline underline-offset-4 hover:text-champagne">
            Înapoi la autentificare
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm text-muted-foreground">
            Scrie adresa de email a contului și îți trimitem un link pentru a alege o parolă nouă.
          </p>
          <form onSubmit={submit} className="mt-8 space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Email</Label>
              <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
            </div>
            {send.error && (
              <Alert variant="destructive">
                <AlertDescription>{send.error.message}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" size="lg" disabled={send.isPending} className="w-full h-12">
              {send.isPending ? "Se trimite…" : "Trimite linkul de resetare"}
            </Button>
          </form>
          <p className="mt-8 text-center text-sm text-muted-foreground">
            <Link href="/login" className="text-foreground underline underline-offset-4 hover:text-champagne">Înapoi la autentificare</Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
