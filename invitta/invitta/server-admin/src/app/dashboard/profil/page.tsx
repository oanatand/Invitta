"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { PasswordChecklist } from "@/components/PasswordChecklist";
import { usePwned } from "@/lib/use-pwned";
import { isStrongPassword, passwordMessage, PWNED_MESSAGE } from "@/lib/password";
import { PasswordInput } from "@/components/PasswordInput";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ME_KEY, useSession, useUpdateProfile } from "@/lib/session";

const label = "text-xs uppercase tracking-[0.2em] text-muted-foreground";

export default function Profile() {
  const session = useSession();
  const update = useUpdateProfile();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [saved, setSaved] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pw, setPw] = useState({ cur: "", next: "", confirm: "" });
  const pwned = usePwned(pw.next);
  const router = useRouter();
  const qc = useQueryClient();
  const [delOpen, setDelOpen] = useState(false);
  const [delPw, setDelPw] = useState("");
  const [delErr, setDelErr] = useState("");
  const [deleting, setDeleting] = useState(false);

  const deleteAccount = async (e: FormEvent) => {
    e.preventDefault();
    setDeleting(true);
    setDelErr("");
    try {
      await api("/me/delete", { body: { password: delPw } });
      qc.clear();
      qc.setQueryData(ME_KEY, { user: null, invitations: [] });
      router.push("/");
    } catch (err) {
      setDelErr(err instanceof Error ? err.message : "A apărut o eroare.");
      setDeleting(false);
    }
  };

  useEffect(() => {
    if (session) setForm({ name: session.name, email: session.email, phone: session.phone ?? "" });
  }, [session]);

  const save = (e: FormEvent) => {
    e.preventDefault();
    update.mutate(
      { name: form.name, email: form.email, phone: form.phone || null },
      {
        onSuccess: () => {
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        },
      },
    );
  };

  const changePw = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStrongPassword(pw.next)) return setPwMsg(passwordMessage(pw.next));
    if (pwned) return setPwMsg(PWNED_MESSAGE);
    if (pw.next !== pw.confirm) return setPwMsg("Parolele nu coincid.");
    try {
      await api("/me/password", { body: { current: pw.cur, next: pw.next } });
      setPw({ cur: "", next: "", confirm: "" });
      setPwMsg("Parola a fost schimbată.");
    } catch (err) {
      setPwMsg(err instanceof Error ? err.message : "A apărut o eroare.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Contul tău</p>
      <h1 className="mt-3 font-serif text-5xl">Profilul meu</h1>

      <form onSubmit={save} className="mt-12 space-y-6">
        <h2 className="font-serif text-2xl">Detaliile mele</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name" className={label}>Nume</Label>
            <Input id="name" autoComplete="name" required className="h-11" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className={label}>Email</Label>
            <Input id="email" type="email" autoComplete="email" required className="h-11" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone" className={label}>Telefon</Label>
            <Input id="phone" type="tel" autoComplete="tel" inputMode="tel" className="h-11" placeholder="07xx xxx xxx" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>
        {update.error && (
          <Alert variant="destructive">
            <AlertDescription>{update.error.message}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" size="lg" disabled={update.isPending}>{saved ? "✓ Salvat" : "Salvează"}</Button>
      </form>

      <form onSubmit={changePw} className="mt-16 space-y-6 border-t border-border pt-12">
        <h2 className="font-serif text-2xl">Schimbă parola</h2>
        <div className="space-y-2">
          <Label htmlFor="pw-cur" className={label}>Parola curentă</Label>
          <PasswordInput id="pw-cur" autoComplete="current-password" required className="h-11" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="pw-next" className={label}>Parola nouă</Label>
            <PasswordInput id="pw-next" autoComplete="new-password" required className="h-11" value={pw.next} onChange={(e) => { setPw({ ...pw, next: e.target.value }); setPwMsg(""); }} />
            <PasswordChecklist value={pw.next} pwned={pwned} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pw-confirm" className={label}>Confirmă parola</Label>
            <PasswordInput id="pw-confirm" autoComplete="new-password" required className="h-11" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          </div>
        </div>
        {pwMsg && (
          <Alert>
            <AlertDescription>{pwMsg}</AlertDescription>
          </Alert>
        )}
        <Button type="submit" variant="outline" size="lg" className="border-foreground">Schimbă parola</Button>
      </form>

      <section className="mt-16 space-y-4 border-t border-border pt-12">
        <h2 className="font-serif text-2xl">Șterge contul</h2>
        <p className="text-sm text-muted-foreground">
          Se șterg definitiv contul, toate invitațiile, listele de invitați, confirmările, mesele și facturile. Linkurile trimise invitaților nu vor mai funcționa, iar sumele plătite nu se returnează. Acțiunea nu poate fi anulată.
        </p>
        <Button type="button" variant="outline" size="lg" className="border-destructive text-destructive hover:bg-destructive hover:text-white" onClick={() => { setDelPw(""); setDelErr(""); setDelOpen(true); }}>
          Șterge contul
        </Button>
      </section>

      <AlertDialog open={delOpen} onOpenChange={(o) => !deleting && setDelOpen(o)}>
        <AlertDialogContent>
          <form onSubmit={deleteAccount} className="space-y-4">
            <AlertDialogHeader>
              <AlertDialogTitle>Sigur vrei să îți ștergi contul?</AlertDialogTitle>
              <AlertDialogDescription>
                Toate datele tale dispar definitiv. Ca să confirmi, scrie parola contului.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-2">
              <Label htmlFor="del-pw" className={label}>Parola</Label>
              <PasswordInput id="del-pw" autoComplete="current-password" required className="h-11" value={delPw} onChange={(e) => setDelPw(e.target.value)} />
            </div>
            {delErr && <p role="alert" className="text-sm text-destructive">{delErr}</p>}
            <AlertDialogFooter>
              <AlertDialogCancel type="button" disabled={deleting}>Renunț</AlertDialogCancel>
              <Button type="submit" disabled={deleting || !delPw} className="bg-destructive text-white hover:bg-destructive/90">
                {deleting ? "Se șterge…" : "Da, șterge contul"}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
