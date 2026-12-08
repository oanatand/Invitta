"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PasswordInput } from "@/components/PasswordInput";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, type Invitation } from "@/lib/api";
import { COLLECTION } from "@/lib/collection";
import { isStrongPassword, PASSWORD_RULE_MESSAGE } from "@/lib/password";
import { ME_KEY, initialContent, useAuthActions, useRedirectIfSignedIn } from "@/lib/session";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", pwd: "" });
  const [accepted, setAccepted] = useState(false);
  const [pwdTouched, setPwdTouched] = useState(false);
  const pwdError = pwdTouched && !isStrongPassword(form.pwd);
  const { register } = useAuthActions();
  useRedirectIfSignedIn("/modele");
  const qc = useQueryClient();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setPwdTouched(true);
    if (!isStrongPassword(form.pwd)) return;
    register.mutate(
      { name: form.name, email: form.email, password: form.pwd, acceptTerms: true },
      {
        onSuccess: async (me) => {
          // Arrived from "Alege invitația" on a design: create that invitation now, then go pay for it.
          const slug = new URLSearchParams(window.location.search).get("model");
          if (slug && COLLECTION.some((m) => m.slug === slug)) {
            try {
              const { invitation } = await api<{ invitation: Invitation }>("/invitations", {
                body: { modelSlug: slug, content: initialContent(me.user?.name, slug) },
              });
              qc.setQueryData(["invitation", invitation.id], invitation);
              await qc.invalidateQueries({ queryKey: ME_KEY });
              router.push("/dashboard/plata");
              return;
            } catch {
              // fall through to the dashboard; the design can be picked again from there
            }
          }
          router.push("/dashboard");
        },
      },
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory px-6 py-16">
      <div className="w-full max-w-md">
        <Link href="/" className="block text-center font-serif text-2xl mb-12">Invitta<span className="text-champagne"> · </span>RSVP</Link>
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Începe gratuit</p>
          <h1 className="mt-3 font-serif text-4xl">Creează invitația voastră</h1>
          <p className="mt-3 text-sm text-muted-foreground">Două minute. Fără card de credit.</p>
        </div>

        <form onSubmit={submit} className="mt-10 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Numele vostru</Label>
            <Input
              id="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ioana & Andrei"
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Parolă</Label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              required
              value={form.pwd}
              onChange={(e) => setForm({ ...form, pwd: e.target.value })}
              onBlur={() => form.pwd && setPwdTouched(true)}
              aria-invalid={pwdError}
              className="h-11"
            />
            <p role={pwdError ? "alert" : undefined} className={`text-xs ${pwdError ? "text-destructive" : "text-muted-foreground"}`}>{PASSWORD_RULE_MESSAGE}</p>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox id="terms" required checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} className="mt-0.5" />
            <Label htmlFor="terms" className="text-sm font-normal leading-relaxed text-muted-foreground">
              Am citit și sunt de acord cu{" "}
              <Link href="/termeni" target="_blank" className="text-foreground underline underline-offset-4">Termenii și condițiile</Link>{" "}
              și cu{" "}
              <Link href="/confidentialitate" target="_blank" className="text-foreground underline underline-offset-4">Politica de confidențialitate</Link>.
            </Label>
          </div>
          {register.error && (
            <Alert variant="destructive">
              <AlertDescription>{register.error.message}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" size="lg" disabled={register.isPending || !accepted} className="w-full h-12">
            Creează contul
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Ai deja cont? <Link href="/login" className="text-foreground underline underline-offset-4 hover:text-champagne">Autentifică-te</Link>
        </p>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          Sau <Link href="/modele" className="text-foreground underline underline-offset-4 hover:text-champagne">vezi mai întâi modelele</Link>
        </p>
      </div>
    </div>
  );
}
