"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { AuthShell } from "@/components/AuthShell";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordChecklist } from "@/components/PasswordChecklist";
import { isStrongPassword } from "@/lib/password";
import { usePwned } from "@/lib/use-pwned";
import { PasswordInput } from "@/components/PasswordInput";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";


function ResetForm() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [touched, setTouched] = useState(false);

  const reset = useMutation({
    mutationFn: (b: { token: string; password: string; confirmPassword: string }) =>
      api<{ ok: true }>("/auth/reset", { body: b }),
    onSuccess: () => setTimeout(() => router.push("/login"), 2500),
  });

  const pwned = usePwned(pwd);
  const shortShown = pwd.length > 0 && (!isStrongPassword(pwd) || pwned);
  const mismatch = confirm.length > 0 && pwd !== confirm;
  const valid = isStrongPassword(pwd) && !pwned && pwd === confirm;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
    reset.mutate({ token, password: pwd, confirmPassword: confirm });
  };

  if (!token) {
    return (
      <div className="mt-10 space-y-6">
        <Alert variant="destructive">
          <AlertDescription>Linkul de resetare nu este complet. Cere unul nou.</AlertDescription>
        </Alert>
        <Link href="/forgot-password" className="block text-center text-sm text-foreground underline underline-offset-4 hover:text-champagne">
          Cere un link nou
        </Link>
      </div>
    );
  }

  if (reset.isSuccess) {
    return (
      <div className="mt-10 space-y-6">
        <Alert>
          <AlertDescription>Parola a fost schimbată. Te ducem la autentificare…</AlertDescription>
        </Alert>
        <Link href="/login" className="block text-center text-sm text-foreground underline underline-offset-4 hover:text-champagne">
          Mergi la autentificare
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-10 space-y-6" noValidate>
      <div className="space-y-2">
        <Label htmlFor="password" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Parolă nouă</Label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          required
          value={pwd}
          onChange={(e) => setPwd(e.target.value)}
          aria-invalid={shortShown}
          className="h-11"
        />
        <PasswordChecklist value={pwd} pwned={pwned} attempted={touched} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirm" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Repetă parola nouă</Label>
        <PasswordInput
          id="confirm"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          aria-invalid={mismatch}
          className="h-11"
        />
        {mismatch && <p className="text-xs text-destructive">Parolele nu coincid.</p>}
        {!mismatch && confirm.length > 0 && <p className="text-xs text-muted-foreground">Parolele coincid.</p>}
      </div>
      {reset.error && (
        <Alert variant="destructive">
          <AlertDescription>
            {reset.error.message}{" "}
            <Link href="/forgot-password" className="underline underline-offset-4">Cere un link nou</Link>
          </AlertDescription>
        </Alert>
      )}
      <Button type="submit" size="lg" disabled={reset.isPending || (touched && !valid)} className="w-full h-12">
        {reset.isPending ? "Se salvează…" : "Schimbă parola"}
      </Button>
    </form>
  );
}

export default function ResetPassword() {
  return (
    <AuthShell eyebrow="Aproape gata" title="Alege o parolă nouă">
      <Suspense>
        <ResetForm />
      </Suspense>
    </AuthShell>
  );
}
