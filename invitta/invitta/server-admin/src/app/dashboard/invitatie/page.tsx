"use client";

import { useMutation } from "@tanstack/react-query";
import { cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { GALLERY } from "@/lib/assets";
import {
  DEFAULT_CONTENT,
  BURGUNDY_SLUG,
  ICON_OPTIONS,
  SECTION_LABELS,
  MIDNIGHT_SLUG,
  withDefaults,
  type IconKey,
  type InvitationContent as Data,
  type MenuCourse,
  type ScheduleItem,
  type Section,
} from "@/lib/invitation-content";
import { MapLink, PlaceSearch } from "@/components/PlaceSearch";
import { SHARP_WIDTH, prepareImage } from "@/lib/image";
import { useInvitation } from "@/lib/queries";
import { useSession } from "@/lib/session";

const input =
  "w-full rounded-xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-champagne transition-colors placeholder:text-muted-foreground/75";

export default function Builder() {
  const session = useSession();
  const invitationId = session?.invitation?.id;
  const slug = session?.invitation?.slug ?? "";
  const { data: invitation } = useInvitation(invitationId);

  const [tab, setTab] = useState<"info" | "people" | "places" | "program" | "details" | "custom" | "sections">("info");
  const model = session?.invitation?.modelSlug;
  const [data, setData] = useState<Data>(DEFAULT_CONTENT);
  const [hydrated, setHydrated] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  // Arrived here straight from a successful payment (?plata=ok): say so once, then clean the URL.
  const [justPaid, setJustPaid] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("plata") === "ok") {
      setJustPaid(true);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);
  const dirty = useRef(false);
  const latest = useRef(data);
  useEffect(() => {
    latest.current = data;
  }, [data]);

  // Load the saved content once.
  useEffect(() => {
    if (invitation && !hydrated) {
      setData(withDefaults(invitation.content, invitation.modelSlug));
      setHydrated(true);
    }
  }, [invitation, hydrated]);

  const saveMutation = useMutation({
    mutationFn: (content: Data) =>
      api(`/invitations/${invitationId}`, { method: "PATCH", body: { content } }),
  });

  const inflight = useRef<Promise<unknown> | null>(null);
  const persist = useCallback((): Promise<unknown> => {
    if (!invitationId) return Promise.resolve();
    // An autosave may already be on its way: wait for it, so "Previzualizare" never shows the old order.
    if (!dirty.current) return inflight.current ?? Promise.resolve();
    dirty.current = false;
    const p = saveMutation
      .mutateAsync(latest.current)
      .then(() => setSaveError(""))
      .catch((e: unknown) => {
        dirty.current = true;
        setSaveError(
          (e as { status?: number })?.status === 413
            ? "Invitația e prea mare ca să se salveze (probabil sunt prea multe poze sau prea mari). Șterge câteva poze și încearcă din nou."
            : "Nu am putut salva modificările. Verifică conexiunea și apasă „Reîncearcă”.",
        );
      })
      .finally(() => {
        if (inflight.current === p) inflight.current = null;
      });
    inflight.current = p;
    return p;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invitationId]);

  // Autosave 800ms after the last edit, and once more when leaving the page.
  useEffect(() => {
    if (!hydrated || !dirty.current) return;
    const t = setTimeout(persist, 800);
    return () => clearTimeout(t);
  }, [data, hydrated, persist]);
  useEffect(
    () => () => {
      if (dirty.current && invitationId) {
        api(`/invitations/${invitationId}`, { method: "PATCH", body: { content: latest.current } }).catch(() => {});
      }
    },
    [invitationId],
  );

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    dirty.current = true;
    setData((d) => ({ ...d, [k]: v }));
  };

  // Preview reads the *saved* invitation, so flush pending edits first. The tab is opened
  // synchronously (popup blockers) and pointed at the preview once the save finished.
  const openPreview = (e: React.MouseEvent) => {
    e.preventDefault();
    const w = window.open("about:blank", "_blank");
    persist().finally(() => {
      if (w) w.location.href = "/invitatie/preview";
      else window.location.href = "/invitatie/preview";
    });
  };

  const save = async () => {
    await persist();
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  if (!hydrated) {
    return <p className="px-6 py-24 text-center text-xs uppercase tracking-[0.35em] text-muted-foreground">Se încarcă…</p>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
      {saveError && (
        <div role="alert" className="mb-8 flex items-center justify-between gap-4 rounded-md border border-destructive/50 bg-card px-5 py-4 text-sm text-destructive">
          <p>{saveError}</p>
          <button type="button" onClick={() => void persist()} className="shrink-0 text-xs uppercase tracking-[0.2em] underline underline-offset-4">Reîncearcă</button>
        </div>
      )}
      {justPaid && (
        <div role="status" className="mb-8 flex items-center justify-between gap-4 rounded-md border border-border bg-card px-5 py-4 text-sm">
          <p>Plata a fost confirmată. Invitația ta este activă: poți trimite linkul invitaților, iar factura e în „Facturile mele”.</p>
          <button type="button" onClick={() => setJustPaid(false)} className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">Închide</button>
        </div>
      )}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Editor</p>
          <h1 className="mt-2 font-serif text-4xl">Invitația voastră</h1>
          <p className="mt-2 text-sm text-muted-foreground">Personalizați fiecare detaliu. Modificările sunt salvate automat.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            // The shared link shows the *saved* invitation, so save pending edits before handing it out.
            onClick={() => persist().finally(() => setShareOpen(true))}
            className="h-auto rounded-full border-foreground bg-foreground/0 px-6 py-3 shadow-none hover:bg-foreground hover:text-background"
          >
            Trimite invitația
          </Button>
          <a
            href="/invitatie/preview"
            onClick={openPreview}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-border bg-card px-6 py-3 text-sm hover:border-champagne transition inline-flex items-center gap-2"
          >
            <span>Previzualizare</span>
            <span className="text-champagne">↗</span>
          </a>
          <Button onClick={save} className="h-auto rounded-[4px] px-6 py-3 shadow-none hover:opacity-90">
            {saved ? "✓ Salvat" : saveMutation.isPending ? "Se salvează…" : "Salvează"}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="mb-8">
        <TabsList className="h-auto w-fit flex-wrap justify-start gap-1 rounded-md bg-secondary/40 p-1">
          {[
            { id: "info", label: "Informații generale" },
            { id: "people", label: "Sărbătoriți" },
            { id: "places", label: "Detalii locații" },
            { id: "program", label: model === MIDNIGHT_SLUG ? "Program și meniu" : "Program" },
            ...(model === BURGUNDY_SLUG ? [{ id: "details", label: "Detalii eveniment" }] : []),
            { id: "custom", label: "Personalizare avansată" },
            { id: "sections", label: "Secțiuni" },
          ].map((t) => (
            <TabsTrigger
              key={t.id}
              value={t.id}
              className="rounded-xl px-4 py-2 text-xs sm:text-sm text-muted-foreground hover:text-foreground data-[state=active]:bg-ivory data-[state=active]:text-foreground data-[state=active]:shadow-sm"
            >
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <SectionsCtx.Provider value={{ sections: data.sections, onChange: (x) => set("sections", x), heroImage: data.heroImage, onHeroImage: (v) => set("heroImage", v) }}>
      <div className="space-y-8">
        {tab === "info" && <InfoTab data={data} set={set} />}
        {tab === "people" && <PeopleTab data={data} set={set} />}
        {tab === "places" && <PlacesTab data={data} set={set} />}
        {tab === "program" && <ProgramTab data={data} set={set} model={model} />}
        {tab === "details" && <EventDetailsTab data={data} set={set} />}
        {tab === "custom" && <CustomTab data={data} set={set} />}
        {tab === "sections" && (
          <SectionsTab sections={data.sections} onChange={(s) => set("sections", s)} />
        )}
        <div className="text-center pt-4">
          <a
            href="/invitatie/preview"
            onClick={openPreview}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-muted-foreground hover:text-foreground transition"
          >
            Deschide previzualizarea într-o pagină nouă
            <span className="text-champagne">↗</span>
          </a>
        </div>
      </div>
      </SectionsCtx.Provider>
      {shareOpen && <ShareDialog slug={slug} paid={session?.paid === true} onClose={() => setShareOpen(false)} />}
    </div>
  );
}

function ShareDialog({ slug, paid, onClose }: { slug: string; paid: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const link = typeof window !== "undefined" && slug ? `${window.location.origin}/invitatie/${slug}` : "";
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };
  if (!paid) {
    return (
      <Dialog open onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="w-full sm:max-w-lg rounded-2xl bg-background p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Distribuie</p>
          <DialogTitle className="mt-2 font-serif text-3xl font-normal">Activează invitația</DialogTitle>
          <DialogDescription className="mt-2 text-sm text-muted-foreground">
            Linkul pentru invitați și confirmările RSVP se activează după plată. Poți continua să editezi invitația oricând.
          </DialogDescription>
          <Button asChild className="mt-6 h-auto w-full rounded-[4px] px-4 py-3 shadow-none">
            <a href="/dashboard/plata">Mergi la plată</a>
          </Button>
          <Button variant="ghost" onClick={onClose} className="mt-3 w-full text-xs uppercase tracking-[0.3em] text-muted-foreground hover:bg-transparent hover:text-foreground">
            Închide
          </Button>
        </DialogContent>
      </Dialog>
    );
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-full sm:max-w-lg rounded-2xl bg-background p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Distribuie</p>
        <DialogTitle className="mt-2 font-serif text-3xl font-normal">Trimite invitația</DialogTitle>
        <DialogDescription className="mt-2 text-sm text-muted-foreground">
          Copiază linkul și trimite-l invitaților. Oricine îl deschide vede invitația.
        </DialogDescription>
        <Input readOnly value={link || "Se generează linkul…"} onFocus={(e) => e.target.select()} className={`${input} mt-6 font-mono text-xs`} />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
          <Button disabled={!link} onClick={copy} className="h-auto rounded-[4px] px-4 py-3 shadow-none">
            {copied ? "✓ Copiat" : "Copiază linkul"}
          </Button>
          <Button asChild variant="outline" className="h-auto rounded-[4px] px-4 py-3 shadow-none hover:border-foreground">
            <a
              href={link ? `https://wa.me/?text=${encodeURIComponent(link)}` : undefined}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp
            </a>
          </Button>
          <Button asChild variant="outline" className="h-auto rounded-[4px] px-4 py-3 shadow-none hover:border-foreground">
            <a href={link || undefined} target="_blank" rel="noreferrer">
              Deschide
            </a>
          </Button>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Linkul arată mereu versiunea salvată a invitației, iar confirmările invitaților ajung în secțiunea RSVP.
        </p>
        <Button variant="ghost" onClick={onClose} className="mt-6 w-full text-xs uppercase tracking-[0.3em] text-muted-foreground hover:bg-transparent hover:text-foreground">
          Închide
        </Button>
      </DialogContent>
    </Dialog>
  );
}

/* ============================ Tabs ============================ */

type SectionsApi = { sections: Section[]; onChange: (s: Section[]) => void; heroImage: string; onHeroImage: (v: string) => void };
const SectionsCtx = createContext<SectionsApi | null>(null);

/**
 * "Fundal secțiune" at the bottom of a card: the picture behind that section of the invitation, with the
 * same gallery / upload / remove as everywhere else, plus a colour. `keys` is the section(s) the
 * card controls; every section has its own background.
 */
function SectionBackground({ keys }: { keys: string[] }) {
  const api = useContext(SectionsCtx);
  const [open, setOpen] = useState(false);
  if (!api) return null;
  const mine = api.sections.filter((x) => keys.includes(x.key));
  if (mine.length === 0) return null; // this design does not have the section
  const isCover = keys[0] === "hero";
  const image = isCover ? api.heroImage : (mine.find((x) => x.bgImage)?.bgImage ?? "");
  const color = isCover ? "" : (mine.find((x) => x.bgColor)?.bgColor ?? "");

  const patch = (change: Partial<Section>) =>
    api.onChange(api.sections.map((x) => (keys.includes(x.key) ? { ...x, ...change } : x)));
  const setImage = (v: string) => (isCover ? api.onHeroImage(v) : patch({ bgImage: v || undefined }));

  return (
    <div className="border-t border-border pt-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-11 w-11 shrink-0 rounded-md border border-border bg-muted bg-cover bg-center"
            style={{ backgroundImage: image ? `url("${image}")` : undefined, backgroundColor: color || undefined }}
          />
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{isCover ? "Imaginea primei pagini" : "Fundal secțiune"}</p>
            <p className="text-xs text-muted-foreground">{image ? "Imagine aleasă" : color ? "Culoare aleasă" : "Fundalul modelului"}</p>
          </div>
        </div>
        <Button type="button" size="sm" variant="outline" aria-expanded={open} onClick={() => setOpen(!open)} className="h-auto rounded-[4px] px-4 py-2 shadow-none">
          {open ? "Închide" : "Schimbă fundalul"}
        </Button>
      </div>
      {open && (
        <div className="mt-4 space-y-4">
          <ImagePicker value={image} onChange={setImage} />
          {!isCover && (
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Culoare de fundal</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {BG_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Culoare ${c}`}
                    aria-pressed={color === c}
                    onClick={() => patch({ bgColor: c })}
                    className={`h-8 w-8 rounded-full border transition ${color === c ? "ring-2 ring-foreground ring-offset-2" : "border-border"}`}
                    style={{ background: c }}
                  />
                ))}
                <label className="ml-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="color"
                    value={color || "#2f3b32"}
                    onChange={(e) => patch({ bgColor: e.target.value })}
                    className="h-8 w-10 cursor-pointer rounded border border-border bg-transparent p-0.5"
                  />
                  Altă culoare
                </label>
                {color && (
                  <Button type="button" variant="ghost" onClick={() => patch({ bgColor: undefined })} className="h-auto px-2 py-1 text-xs uppercase tracking-[0.2em] text-muted-foreground hover:bg-transparent hover:text-foreground">
                    Culoarea modelului
                  </Button>
                )}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">Culoarea textului se adaptează singură, ca să rămână lizibil.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Card({ title, hint, section, children }: { title: string; hint?: string; section?: string[]; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-md border border-border bg-card overflow-hidden">
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          className="h-auto w-full justify-between whitespace-normal rounded-none px-6 py-5 text-left font-normal hover:bg-transparent"
        >
          <div>
            <h3 className="font-serif text-xl">{title}</h3>
            {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
          </div>
          <span className={`text-champagne transition-transform ${open ? "rotate-180" : ""}`}>⌄</span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="px-6 pb-6 space-y-5 border-t border-border pt-5">
        {children}
        {section && <SectionBackground keys={section} />}
      </CollapsibleContent>
    </Collapsible>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode | ((id: string) => React.ReactNode);
}) {
  const id = useId();
  let body: React.ReactNode;
  if (typeof children === "function") body = children(id);
  else if (isValidElement<{ id?: string }>(children) && (children.type === Input || children.type === Textarea))
    body = cloneElement(children, { id });
  else body = children;
  return (
    <div>
      <Label htmlFor={id} className="text-[11px] font-normal uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
        {label}
        {hint && <span className="opacity-50" title={hint}>ⓘ</span>}
      </Label>
      <div className="mt-2">{body}</div>
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">{children}</div>;
}

/* -------------- Info tab (hero / countdown / general) -------------- */

function InfoTab({ data, set }: { data: Data; set: <K extends keyof Data>(k: K, v: Data[K]) => void }) {
  return (
    <>
      <Card section={["hero"]} title="Prima pagină" hint="Imaginea de fundal și textele din antet">
        <Field label="Imagine de fundal pentru prima pagina">
          <ImagePicker value={data.heroImage} onChange={(v) => set("heroImage", v)} />
        </Field>

        <Field label="Text introducere">
          <Textarea rows={2} className={input} value={data.heroIntro}
            onChange={(e) => set("heroIntro", e.target.value)} />
        </Field>

        <Row>
          <Field label="Text mic din antet">
            <Input className={input} value={data.heroSmall}
              onChange={(e) => set("heroSmall", e.target.value)} />
          </Field>
          <Field label="Text înlocuire nume">
            <Input className={input} value={data.headerReplacement}
              onChange={(e) => set("headerReplacement", e.target.value)} />
          </Field>
        </Row>

        <Field label="Font pentru textul din antet">
          {(id) => (
            <Select value={data.headerFont} onValueChange={(v) => set("headerFont", v)}>
              <SelectTrigger id={id} className={`${input} h-auto shadow-none`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cormorant">Cormorant Garamond</SelectItem>
                <SelectItem value="playfair">Playfair Display</SelectItem>
                <SelectItem value="italianno">Italianno</SelectItem>
                <SelectItem value="dmserif">DM Serif Display</SelectItem>
              </SelectContent>
            </Select>
          )}
        </Field>
      </Card>

      <Card section={["countdown"]} title="Data și numărătoarea inversă" hint="Data nunții și textele din contor">
        <Row>
          <Field label="Data nunții">
            <Input type="date" className={input} value={data.date}
              onChange={(e) => set("date", e.target.value)} />
          </Field>
          <Field label="Ora">
            <Input type="time" className={input} value={data.time}
              onChange={(e) => set("time", e.target.value)} />
          </Field>
        </Row>
        <Field label="Text înlocuire dată" hint="Cum apare data afișată">
          <Input className={input} value={data.dateLabel}
            onChange={(e) => set("dateLabel", e.target.value)} />
        </Field>
      </Card>

    </>
  );
}

/* -------------- People tab -------------- */

function PeopleTab({ data, set }: { data: Data; set: <K extends keyof Data>(k: K, v: Data[K]) => void }) {
  return (
    <>
      <Card section={["couple"]} title="Despre sărbătoriți">
        <Row>
          <Field label="Prenume mireasă">
            <Input className={input} value={data.brideFirst} onChange={(e) => set("brideFirst", e.target.value)} />
          </Field>
          <Field label="Nume mireasă">
            <Input className={input} value={data.brideLast} onChange={(e) => set("brideLast", e.target.value)} />
          </Field>
          <Field label="Prenume mire">
            <Input className={input} value={data.groomFirst} onChange={(e) => set("groomFirst", e.target.value)} />
          </Field>
          <Field label="Nume mire">
            <Input className={input} value={data.groomLast} onChange={(e) => set("groomLast", e.target.value)} />
          </Field>
        </Row>
      </Card>

      <Card section={["parents"]} title="Părinții și nașii">
        <Field label="Etichetă părinți" hint="Cum sunt prezentați părinții">
          <Input className={input} value={data.parentsLabel} onChange={(e) => set("parentsLabel", e.target.value)} />
        </Field>
        <Field label="Numele părinților">
          <Textarea rows={3} className={input} placeholder="Ex: Maria și Cristi Popescu"
            value={data.parentsNames} onChange={(e) => set("parentsNames", e.target.value)} />
        </Field>
        <Field label="Etichetă nași">
          <Input className={input} value={data.godparentsLabel}
            onChange={(e) => set("godparentsLabel", e.target.value)} />
        </Field>
        <Field label="Numele nașilor">
          <Textarea rows={3} className={input} placeholder="Ex: Andreea și Vlad Marin"
            value={data.godparentsNames} onChange={(e) => set("godparentsNames", e.target.value)} />
        </Field>
      </Card>
    </>
  );
}

/* -------------- Places tab -------------- */

function PlacesTab({ data, set }: { data: Data; set: <K extends keyof Data>(k: K, v: Data[K]) => void }) {
  return (
    <>
      <Card section={["civil"]} title="Cununia civilă" hint="Lasă necompletată dacă nu o vrei în invitație.">
        <Field label="Denumire local">
          <PlaceSearch
            value={data.civilVenue}
            className={input}
            placeholder="Caută locul pe Google Maps"
            onType={(t) => { set("civilVenue", t); set("civilPlaceId", ""); }}
            onPick={(p) => { set("civilVenue", p.venue); set("civilAddress", p.address); set("civilCity", p.city); set("civilPlaceId", p.placeId); }}
          />
        </Field>
        <Row>
          <Field label="Adresa">
            <Input className={input} value={data.civilAddress} onChange={(e) => { set("civilAddress", e.target.value); set("civilPlaceId", ""); }} />
          </Field>
          <Field label="Orașul și țara">
            <Input className={input} value={data.civilCity} onChange={(e) => { set("civilCity", e.target.value); set("civilPlaceId", ""); }} />
          </Field>
        </Row>
        <MapLink venue={data.civilVenue} address={data.civilAddress} city={data.civilCity} placeId={data.civilPlaceId} />
        <Toggle label="Arată harta în invitație, în loc de butonul „Vezi hartă”" value={data.civilShowMap === true} onChange={(v) => set("civilShowMap", v)} />
        <Field label="Ora">
          <Input type="time" className={input} value={data.civilDate} onChange={(e) => set("civilDate", e.target.value)} />
        </Field>
      </Card>

      <Card section={["religious"]} title="Cununia religioasă" hint="Lasă necompletată dacă nu o vrei în invitație.">
        <Field label="Locație cununie religioasă">
          <PlaceSearch
            value={data.religiousVenue}
            className={input}
            placeholder="Caută locul pe Google Maps"
            onType={(t) => { set("religiousVenue", t); set("religiousPlaceId", ""); }}
            onPick={(p) => { set("religiousVenue", p.venue); set("religiousAddress", p.address); set("religiousCity", p.city); set("religiousPlaceId", p.placeId); }}
          />
        </Field>
        <Row>
          <Field label="Adresa">
            <Input className={input} value={data.religiousAddress}
              onChange={(e) => { set("religiousAddress", e.target.value); set("religiousPlaceId", ""); }} />
          </Field>
          <Field label="Orașul și țara">
            <Input className={input} value={data.religiousCity}
              onChange={(e) => { set("religiousCity", e.target.value); set("religiousPlaceId", ""); }} />
          </Field>
        </Row>
        <MapLink venue={data.religiousVenue} address={data.religiousAddress} city={data.religiousCity} placeId={data.religiousPlaceId} />
        <Toggle label="Arată harta în invitație, în loc de butonul „Vezi hartă”" value={data.religiousShowMap === true} onChange={(v) => set("religiousShowMap", v)} />
        <Field label="Ora">
          <Input type="time" className={input} value={data.religiousDate} onChange={(e) => set("religiousDate", e.target.value)} />
        </Field>
      </Card>

      <Card section={["party"]} title="Petrecerea">
        <Field label="Denumire local">
          <PlaceSearch
            value={data.partyVenue}
            className={input}
            placeholder="Caută locul pe Google Maps"
            onType={(t) => { set("partyVenue", t); set("partyPlaceId", ""); }}
            onPick={(p) => { set("partyVenue", p.venue); set("partyAddress", p.address); set("partyCity", p.city); set("partyPlaceId", p.placeId); }}
          />
        </Field>
        <Row>
          <Field label="Adresa">
            <Input className={input} value={data.partyAddress}
              onChange={(e) => { set("partyAddress", e.target.value); set("partyPlaceId", ""); }} />
          </Field>
          <Field label="Orașul și țara">
            <Input className={input} value={data.partyCity}
              onChange={(e) => { set("partyCity", e.target.value); set("partyPlaceId", ""); }} />
          </Field>
        </Row>
        <MapLink venue={data.partyVenue} address={data.partyAddress} city={data.partyCity} placeId={data.partyPlaceId} />
        <Toggle label="Arată harta în invitație, în loc de butonul „Vezi hartă”" value={data.partyShowMap === true} onChange={(v) => set("partyShowMap", v)} />
        <Field label="Ora">
          <Input type="time" className={input} value={data.partyDate} onChange={(e) => set("partyDate", e.target.value)} />
        </Field>
      </Card>
    </>
  );
}

/* -------------- Program & menu tab -------------- */

/** Edits a list of rows: each row gets ↑ ↓ ✕ controls and the list gets an "add" button. */
function useListEditor<T>(items: T[], onChange: (next: T[]) => void, blank: T) {
  const patch = (i: number, p: Partial<T>) => onChange(items.map((x, j) => (j === i ? { ...x, ...p } : x)));
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const add = () => onChange([...items, { ...blank }]);
  return { patch, remove, move, add };
}

function RowControls({ i, n, move, remove }: { i: number; n: number; move: (i: number, d: -1 | 1) => void; remove: (i: number) => void }) {
  return (
    <div className="flex items-center gap-1">
      <Button type="button" variant="outline" size="icon" disabled={i === 0} onClick={() => move(i, -1)}
        className="h-8 w-8 rounded-full bg-transparent shadow-none" title="Sus">↑</Button>
      <Button type="button" variant="outline" size="icon" disabled={i === n - 1} onClick={() => move(i, 1)}
        className="h-8 w-8 rounded-full bg-transparent shadow-none" title="Jos">↓</Button>
      <Button type="button" variant="outline" size="icon" onClick={() => remove(i)}
        className="h-8 w-8 rounded-full bg-transparent shadow-none hover:text-destructive" title="Șterge">✕</Button>
    </div>
  );
}

function ProgramTab({ data, set, model }: { data: Data; set: <K extends keyof Data>(k: K, v: Data[K]) => void; model?: string }) {
  const illustrated = model === MIDNIGHT_SLUG; // only Midnight Garden draws an illustration per moment
  // Writing a program is asking to show it: switch the section on the first time.
  const turnOn = () => {
    if (data.sections.some((x: Section) => x.key === "schedule" && !x.enabled)) {
      set("sections", data.sections.map((x: Section) => (x.key === "schedule" ? { ...x, enabled: true } : x)));
    }
  };
  const sched = useListEditor<ScheduleItem>(data.schedule, (v) => { set("schedule", v); turnOn(); }, {
    time: "", title: "", desc: "", icon: "clock",
  });
  const menu = useListEditor<MenuCourse>(data.menuCourses, (v) => set("menuCourses", v), {
    label: "", text: "", note: "",
  });
  return (
    <>
      <Card section={["schedule"]} title="Programul evenimentului" hint={illustrated ? "Cronologia evenimentelor, afișată cu ilustrații în invitație." : "Ora și ce se întâmplă, una sub alta. Se pornește singură când adaugi momente și o poți ascunde din tab-ul Secțiuni."}>
        <Row>
          <Field label="Titlu">
            <Input className={input} value={data.scheduleTitle} onChange={(e) => set("scheduleTitle", e.target.value)} />
          </Field>
          <Field label="Notă de final">
            <Input className={input} value={data.scheduleNote} onChange={(e) => set("scheduleNote", e.target.value)} />
          </Field>
        </Row>
        <div className="space-y-3">
          {data.schedule.map((it, i) => (
            <div key={i} className="rounded-md border border-border bg-ivory p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{i + 1}</span>
                <RowControls i={i} n={data.schedule.length} move={sched.move} remove={sched.remove} />
              </div>
              <Row>
                <Field label="Ora">
                  <Input type="time" className={input} value={it.time} onChange={(e) => sched.patch(i, { time: e.target.value })} />
                </Field>
                {illustrated && (
                  <Field label="Ilustrație">
                    <select
                      className={input}
                      value={it.icon}
                      onChange={(e) => sched.patch(i, { icon: e.target.value as IconKey })}
                    >
                      {ICON_OPTIONS.map((o) => (
                        <option key={o.id} value={o.id}>{o.label}</option>
                      ))}
                    </select>
                  </Field>
                )}
              </Row>
              <Field label={illustrated ? "Titlu moment" : "Ce se întâmplă"}>
                <Input className={input} placeholder={illustrated ? undefined : "ex: Primire invitați, moment harpă"} value={it.title} onChange={(e) => sched.patch(i, { title: e.target.value })} />
              </Field>
              <Field label="Descriere">
                <Input className={input} value={it.desc} onChange={(e) => sched.patch(i, { desc: e.target.value })} />
              </Field>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" onClick={sched.add}
          className="h-auto w-full rounded-md border-dashed bg-secondary/30 p-4 font-normal text-muted-foreground shadow-none hover:border-champagne hover:bg-secondary/30 hover:text-foreground">
          + Adaugă moment
        </Button>
      </Card>

      {illustrated && (
      <Card section={["menu"]} title="Meniul" hint="Felurile de mâncare, afișate într-un cadru ornamental.">
        <Row>
          <Field label="Titlu">
            <Input className={input} value={data.menuTitle} onChange={(e) => set("menuTitle", e.target.value)} />
          </Field>
          <Field label="Subtitlu" hint="Ex: locația și ora cinei">
            <Input className={input} value={data.menuSubtitle} onChange={(e) => set("menuSubtitle", e.target.value)} />
          </Field>
        </Row>
        <div className="space-y-3">
          {data.menuCourses.map((c, i) => (
            <div key={i} className="rounded-md border border-border bg-ivory p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{i + 1}</span>
                <RowControls i={i} n={data.menuCourses.length} move={menu.move} remove={menu.remove} />
              </div>
              <Field label="Denumire fel" hint="Ex: Pentru început, Fel principal">
                <Input className={input} value={c.label} onChange={(e) => menu.patch(i, { label: e.target.value })} />
              </Field>
              <Field label="Preparat">
                <Textarea rows={2} className={input} value={c.text} onChange={(e) => menu.patch(i, { text: e.target.value })} />
              </Field>
              <Field label="Mențiune" hint="Linia mică, cursivă. Ex: varianta vegetariană">
                <Input className={input} value={c.note} onChange={(e) => menu.patch(i, { note: e.target.value })} />
              </Field>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" onClick={menu.add}
          className="h-auto w-full rounded-md border-dashed bg-secondary/30 p-4 font-normal text-muted-foreground shadow-none hover:border-champagne hover:bg-secondary/30 hover:text-foreground">
          + Adaugă fel de mâncare
        </Button>
      </Card>
      )}
    </>
  );
}

/* -------------- Event details tab (Burgundy Seal) -------------- */

function EventDetailsTab({ data, set }: { data: Data; set: <K extends keyof Data>(k: K, v: Data[K]) => void }) {
  const colors = data.dressColors;
  const setColor = (i: number, c: string) => set("dressColors", colors.map((x, j) => (j === i ? c : x)));
  return (
    <>
      <Card section={["details"]} title="Dress code și cazare" hint="Paleta de culori recomandată invitaților.">
        <div className="flex flex-wrap items-center gap-3">
          {colors.map((c, i) => (
            <div key={i} className="relative">
              <input
                type="color"
                value={c}
                onChange={(e) => setColor(i, e.target.value)}
                aria-label={`Culoarea ${i + 1}`}
                className="h-12 w-12 cursor-pointer rounded-full border border-border bg-transparent p-0"
              />
              <button
                type="button"
                title="Șterge"
                onClick={() => set("dressColors", colors.filter((_, j) => j !== i))}
                className="absolute -right-1 -top-1 h-5 w-5 rounded-full border border-border bg-card text-[10px] leading-none hover:text-destructive"
              >✕</button>
            </div>
          ))}
          {colors.length < 8 && (
            <Button type="button" variant="outline" onClick={() => set("dressColors", [...colors, "#ffffff"])}
              className="h-12 w-12 rounded-full border-dashed bg-transparent p-0 text-lg shadow-none">+</Button>
          )}
        </div>
        <Field label="Mențiune dress code" hint="Opțional. Ex: ținută de seară">
          <Input className={input} value={data.dressNote} onChange={(e) => set("dressNote", e.target.value)} />
        </Field>
      </Card>

      <Card title="Cazare" hint="Hotelul recomandat invitaților.">
        <Row>
          <Field label="Denumire hotel">
            <Input className={input} value={data.hotelName} onChange={(e) => set("hotelName", e.target.value)} />
          </Field>
          <Field label="Telefon">
            <Input className={input} value={data.hotelPhone} onChange={(e) => set("hotelPhone", e.target.value)} />
          </Field>
        </Row>
      </Card>

      <Card title="Poza de mulțumire" hint="Apare la finalul invitației, în alb-negru.">
        <ImagePicker value={data.thanksImage} onChange={(v) => set("thanksImage", v)} />
      </Card>

      <Card title="Plicul de deschidere">
        <Toggle label="Arată plicul cu sigiliu la deschiderea invitației" value={data.envelope} onChange={(v) => set("envelope", v)} />
      </Card>
    </>
  );
}

/* -------------- Custom tab -------------- */

function CustomTab({ data, set }: { data: Data; set: <K extends keyof Data>(k: K, v: Data[K]) => void }) {
  return (
    <>
      <Card section={["story"]} title="Povestea voastră">
        <Field label="Titlu">
          <Input className={input} value={data.storyTitle} onChange={(e) => set("storyTitle", e.target.value)} />
        </Field>
        <Field label="Text mesaj personalizat">
          <Textarea rows={5} className={input} value={data.storyText}
            onChange={(e) => set("storyText", e.target.value)} />
        </Field>
      </Card>

      <Card section={["thanks"]} title="Mulțumire">
        <Field label="Titlu">
          <Input className={input} value={data.thanksTitle} onChange={(e) => set("thanksTitle", e.target.value)} />
        </Field>
        <Field label="Mesaj">
          <Textarea rows={3} className={input} value={data.thanksText}
            onChange={(e) => set("thanksText", e.target.value)} />
        </Field>
      </Card>

      <Card section={["rsvp"]} title="Confirmare RSVP">
        <Field label="Termen limită confirmare">
          <Input type="date" className={input} value={data.rsvpDeadline}
            onChange={(e) => set("rsvpDeadline", e.target.value)} />
        </Field>
        <Toggle label="Întreabă numărul de persoane" value={data.askPeople} onChange={(v) => set("askPeople", v)} />
        <Toggle label="Întreabă preferințele de meniu" value={data.askMenu} onChange={(v) => set("askMenu", v)} />
      </Card>

      <Card section={["quote"]} title="Citat" hint="Se pornește din tab-ul Secțiuni (Citat). Apare între părinți și detaliile evenimentului.">
        <Field label="Textul citatului">
          <Textarea rows={3} className={input} value={data.quoteText} onChange={(e) => set("quoteText", e.target.value)} />
        </Field>
        <Field label="Autorul">
          <Input className={input} value={data.quoteAuthor} onChange={(e) => set("quoteAuthor", e.target.value)} />
        </Field>
      </Card>

      <Card section={["gallery"]} title="Poze cu voi" hint="Se pornește singură când adaugi poze și o poți ascunde din tab-ul Secțiuni.">
        <PhotosPicker
          photos={data.galleryPhotos}
          onChange={(v) => {
            set("galleryPhotos", v);
            // Adding pictures is asking to show them: switch the section on if it was off.
            if (v.length > 0 && data.sections.some((x: Section) => x.key === "gallery" && !x.enabled)) {
              set("sections", data.sections.map((x: Section) => (x.key === "gallery" ? { ...x, enabled: true } : x)));
            }
          }}
        />
      </Card>
    </>
  );
}

const MAX_PHOTOS = 12;

/** Photos of the couple for the "Poze cu voi" section: several at once, each prepared like any upload. */
function PhotosPicker({ photos, onChange }: { photos: string[]; onChange: (v: string[]) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const list = Array.isArray(photos) ? photos : [];

  const add = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError("");
    setBusy(true);
    try {
      const room = MAX_PHOTOS - list.length;
      const picked = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, room);
      const next: string[] = [];
      for (const f of picked) next.push((await prepareImage(f, { maxSide: 1600, quality: 0.82, keepUnderBytes: 400 * 1024 })).url);
      onChange([...list, ...next]);
      if (files.length > picked.length) setError(`Poți adăuga cel mult ${MAX_PHOTOS} poze; restul au fost ignorate.`);
    } catch {
      setError("Nu am putut citi una dintre poze. Încearcă fișiere JPG sau PNG.");
    } finally {
      setBusy(false);
    }
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { void add(e.target.files); e.target.value = ""; }} />
      {list.length > 0 && (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {list.map((src, i) => (
            <li key={i} className="group relative aspect-[3/4] overflow-hidden rounded-md border border-border bg-noir">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 px-1 py-1 text-white opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                <button type="button" aria-label="Mută la stânga" disabled={i === 0} onClick={() => move(i, -1)} className="h-7 w-7 disabled:opacity-30">←</button>
                <button type="button" aria-label="Șterge poza" onClick={() => onChange(list.filter((_, k) => k !== i))} className="h-7 w-7">✕</button>
                <button type="button" aria-label="Mută la dreapta" disabled={i === list.length - 1} onClick={() => move(i, 1)} className="h-7 w-7 disabled:opacity-30">→</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Button
        type="button"
        variant="outline"
        disabled={busy || list.length >= MAX_PHOTOS}
        onClick={() => fileRef.current?.click()}
        className="h-auto w-full rounded-md border-dashed bg-secondary/30 p-8 font-normal text-muted-foreground shadow-none hover:border-champagne hover:bg-secondary/30 hover:text-foreground"
      >
        {busy ? "Se pregătesc pozele…" : list.length > 0 ? "+ Adaugă alte poze" : "+ Adaugă fotografii"}
      </Button>
      <p className="text-xs text-muted-foreground">{`Până la ${MAX_PHOTOS} poze (${list.length}/${MAX_PHOTOS}). Pozele se micșorează automat ca invitația să se salveze și să se încarce repede.`}</p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="w-full flex items-center justify-between py-2">
      <Label htmlFor={id} className="text-sm font-normal cursor-pointer">{label}</Label>
      <Switch id={id} checked={value} onCheckedChange={onChange} className="data-[state=checked]:bg-noir data-[state=unchecked]:bg-border" />
    </div>
  );
}

/* -------------- Image picker -------------- */

function ImagePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [tab, setTab] = useState<"gallery" | null>(null); // closed until the couple asks for it
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isUpload = value.startsWith("data:");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setNotice("");
    setBusy(true);
    try {
      const img = await prepareImage(f);
      onChange(img.url);
      if (img.resized) setNotice(`Poza era foarte mare și am micșorat-o la ${img.width} × ${img.height} px, ca să se salveze fără probleme. Claritatea rămâne bună pe orice ecran.`);
    } catch {
      setNotice("Nu am putut citi poza. Încearcă un fișier JPG sau PNG.");
    } finally {
      setBusy(false);
    }
  };
  // Only uploads: the pictures that come with the designs are not the couple's to fix.
  const soft = isUpload && dims !== null && Math.max(dims.w, dims.h) < SHARP_WIDTH;

  return (
    <div className="rounded-md border border-dashed border-border bg-secondary/20 p-4">
      <div className="relative mx-auto aspect-[16/9] w-full max-w-lg overflow-hidden rounded-xl bg-noir">
        {value ? (
          <img
            src={value} alt="" className="h-full w-full object-cover"
            onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          />
        ) : (
          <div className="h-full w-full grid place-items-center text-ivory/40 text-sm">Fără imagine</div>
        )}
      </div>

      {busy && <p className="mt-3 text-xs text-muted-foreground" role="status">Se pregătește poza…</p>}
      {notice && <p className="mt-3 text-xs text-muted-foreground" role="status">{notice}</p>}
      {soft && dims && (
        <p className="mt-3 rounded-md border border-champagne/60 bg-card px-3 py-2 text-xs" role="status">
          Poza are doar {dims.w} × {dims.h} px, așa că va părea neclară când ocupă tot ecranul. Pentru un rezultat clar, încarcă o poză de cel puțin {SHARP_WIDTH} px lățime (originalul de la fotograf sau de pe telefon, nu o captură de ecran).
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={tab === "gallery" ? "default" : "secondary"}
          aria-expanded={tab === "gallery"}
          onClick={() => setTab(tab === "gallery" ? null : "gallery")}
          className={`h-auto rounded-[4px] px-4 py-2 shadow-none ${
            tab === "gallery" ? "bg-noir text-ivory hover:bg-noir" : "text-foreground"
          }`}
        >
          🖼  Galerie
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => fileRef.current?.click()}
          className="h-auto rounded-[4px] px-4 py-2 text-foreground shadow-none"
        >
          ↑  Încarcă poză
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => onChange("")}
          className="h-auto rounded-[4px] px-4 py-2 text-muted-foreground shadow-none hover:text-destructive"
        >
          🗑  Șterge
        </Button>
        <input
          ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
      </div>

      {/* "Galerie" opens its own window: a larger grid to browse, one click picks the picture */}
      <Dialog open={tab === "gallery"} onOpenChange={(o) => !o && setTab(null)}>
        <DialogContent className="flex max-h-[88vh] w-full flex-col gap-0 rounded-2xl bg-background p-0 sm:max-w-4xl">
          <div className="border-b border-border px-6 py-5 sm:px-8">
            <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Galerie</p>
            <DialogTitle className="mt-1 font-serif text-3xl font-normal">Alege o imagine</DialogTitle>
            <DialogDescription className="mt-1 text-sm text-muted-foreground">
              Apasă pe o poză ca să o folosești. Poți oricând să încarci propria poză.
            </DialogDescription>
          </div>
          <div className="overflow-y-auto px-6 py-6 sm:px-8">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {GALLERY.map((src, i) => {
                const chosen = value === src;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Folosește poza ${i + 1}`}
                    aria-pressed={chosen}
                    onClick={() => {
                      onChange(src);
                      setTab(null);
                    }}
                    className={`group relative aspect-[4/5] overflow-hidden rounded-lg border-2 bg-card text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
                      chosen ? "border-foreground" : "border-transparent hover:border-champagne"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                    {chosen && (
                      <span className="absolute right-2 top-2 rounded-full bg-foreground px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-background">
                        Aleasă
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <p className="mt-3 text-[10px] text-muted-foreground">
        * Prin încărcarea pozelor, confirmi că imaginile îți aparțin și nu încalcă restricții de drept de autor.
      </p>
    </div>
  );
}

/* -------------- Sections tab (reorder + toggle) -------------- */

/** Ready-made background colours: dark tones keep the light text, pale ones switch the text to dark. */
const BG_SWATCHES = ["#2f3b32", "#1b2a22", "#3a0507", "#1a1a1a", "#1f2a44", "#3b2440", "#efe9df", "#dfe6d8", "#f3e3df"];

function SectionsTab({ sections, onChange }: { sections: Section[]; onChange: (s: Section[]) => void }) {
  const move = (idx: number, dir: -1 | 1) => {
    const next = [...sections];
    const j = idx + dir;
    if (j < 0 || j >= next.length) return;
    if (next[idx].key === "thanks" || next[j].key === "thanks") return; // "Mulțumire" stays last
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next);
  };
  const toggle = (idx: number) => {
    const next = [...sections];
    next[idx] = { ...next[idx], enabled: !next[idx].enabled };
    onChange(next);
  };

  // Drag and drop: grab a row by its handle and drop it where it should go. "Mulțumire" stays last.
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);
  const dragRef = useRef<string | null>(null); // the drop handlers read this, so they never see a stale value
  const reorder = (from: string, to: string) => {
    if (from === to || from === "thanks") return;
    const fromIdx = sections.findIndex((x) => x.key === from);
    const toIdx = sections.findIndex((x) => x.key === to);
    if (fromIdx < 0 || toIdx < 0) return;
    const next = sections.filter((x) => x.key !== from);
    let at = next.findIndex((x) => x.key === to);
    if (fromIdx < toIdx) at += 1; // dragged downwards: land after the row it was dropped on
    if (to === "thanks") at = next.findIndex((x) => x.key === "thanks"); // never below the thank-you
    next.splice(at, 0, sections[fromIdx]);
    onChange(next);
  };
  const endDrag = () => {
    dragRef.current = null;
    setDragKey(null);
    setOverKey(null);
  };

  return (
    <Card title="Secțiuni invitație" hint="Trage secțiunile (sau folosește săgețile) ca să le pui în ordinea dorită și pornește sau ascunde-le. Fundalul fiecărei secțiuni se schimbă din cardul ei.">
      <ul className="space-y-2">
        {sections.map((s, i) => (
          <li
            key={s.key}
            className={`rounded-md border border-border bg-ivory px-4 py-3 transition ${
              s.enabled ? "" : "opacity-50"
            }`}
          >
          <div
            className={`flex items-center gap-3 ${overKey === s.key && dragKey && dragKey !== s.key ? "rounded-md ring-2 ring-champagne ring-offset-4 ring-offset-ivory" : ""}`}
            draggable={s.key !== "thanks"}
            onDragStart={(e) => {
              if ((e.target as HTMLElement).closest("button, input, label")) return e.preventDefault();
              dragRef.current = s.key;
              setDragKey(s.key);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", s.key);
            }}
            onDragOver={(e) => {
              if (!dragRef.current) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (overKey !== s.key) setOverKey(s.key);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragRef.current) reorder(dragRef.current, s.key);
              endDrag();
            }}
            onDragEnd={endDrag}
          >
            <span
              className={`select-none ${s.key === "thanks" ? "text-muted-foreground/30" : "cursor-grab text-muted-foreground active:cursor-grabbing"}`}
              title={s.key === "thanks" ? "Mulțumirea rămâne mereu ultima" : "Trage pentru a muta secțiunea"}
              aria-hidden="true"
            >
              ⋮⋮
            </span>
            <span className="flex-1 font-serif text-lg">
              {SECTION_LABELS[s.key] ?? s.label}
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                onClick={() => move(i, -1)}
                disabled={i === 0 || s.key === "thanks"}
                className="h-8 w-8 rounded-full bg-transparent shadow-none"
                title="Sus"
              >↑</Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => move(i, 1)}
                disabled={i === sections.length - 1 || s.key === "thanks" || sections[i + 1]?.key === "thanks"}
                className="h-8 w-8 rounded-full bg-transparent shadow-none"
                title="Jos"
              >↓</Button>
              <Button
                size="sm"
                variant={s.enabled ? "default" : "secondary"}
                onClick={() => toggle(i)}
                className={`ml-2 h-auto rounded-[4px] px-3 py-1 shadow-none ${
                  s.enabled ? "bg-noir text-ivory hover:bg-noir" : "text-muted-foreground"
                }`}
              >
                {s.enabled ? "Activă" : "Ascunsă"}
              </Button>
            </div>
          </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
