"use client";

import { useEffect, useId, useRef, useState } from "react";
import { GOOGLE_MAPS_KEY, loadPlaces, mapsUrl, toPickedPlace, type PickedPlace } from "@/lib/maps";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Suggestion = { id: string; main: string; secondary: string; prediction: any };

/**
 * The venue-name field with Google Maps suggestions. Picking one fills venue, address and city and
 * remembers the Google place id, so the invitation's "Vezi hartă" opens exactly that place.
 * Without an API key (or if Google fails to load) it is a normal text input.
 */
export function PlaceSearch({
  id,
  value,
  className,
  placeholder,
  onType,
  onPick,
}: {
  id?: string;
  value: string;
  className: string;
  placeholder?: string;
  onType: (text: string) => void;
  onPick: (p: PickedPlace) => void;
}) {
  const listId = useId();
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [empty, setEmpty] = useState(false);
  const lib = useRef<any>(null);
  const token = useRef<any>(null);
  const seq = useRef(0);
  const wrap = useRef<HTMLDivElement>(null);

  // Suggestions are only fetched while the user types here, not when the saved value loads.
  const typing = useRef(false);

  useEffect(() => {
    if (!GOOGLE_MAPS_KEY || !typing.current) return;
    const text = value.trim();
    if (text.length < 3) {
      setItems([]);
      setEmpty(false);
      return;
    }
    const mine = ++seq.current;
    const t = setTimeout(async () => {
      try {
        lib.current ??= await loadPlaces();
        token.current ??= new lib.current.AutocompleteSessionToken();
        const { suggestions } = await lib.current.AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: text,
          sessionToken: token.current,
          language: "ro",
        });
        if (mine !== seq.current) return;
        const next: Suggestion[] = (suggestions ?? [])
          .filter((s: any) => s.placePrediction)
          .slice(0, 6)
          .map((s: any) => ({
            id: s.placePrediction.placeId,
            main: s.placePrediction.mainText?.text ?? s.placePrediction.text?.text ?? "",
            secondary: s.placePrediction.secondaryText?.text ?? "",
            prediction: s.placePrediction,
          }));
        setItems(next);
        setEmpty(next.length === 0);
        setActive(-1);
        setOpen(true);
      } catch {
        // No key, blocked key or offline: stay a plain input.
        setItems([]);
      }
    }, 250);
    return () => clearTimeout(t);
  }, [value]);

  useEffect(() => {
    const away = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", away);
    return () => document.removeEventListener("mousedown", away);
  }, []);

  const pick = async (s: Suggestion) => {
    setOpen(false);
    setItems([]);
    typing.current = false;
    try {
      const place = s.prediction.toPlace();
      await place.fetchFields({ fields: ["id", "displayName", "formattedAddress", "addressComponents"] });
      token.current = null; // one session per picked place
      onPick(toPickedPlace(place));
    } catch {
      onPick({ venue: s.main, address: "", city: s.secondary, placeId: s.id });
    }
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open || items.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      void pick(items[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const searchable = Boolean(GOOGLE_MAPS_KEY);
  return (
    <div ref={wrap} className="relative">
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        className={className}
        role={searchable ? "combobox" : undefined}
        aria-expanded={searchable ? open && items.length > 0 : undefined}
        aria-controls={searchable ? listId : undefined}
        aria-autocomplete={searchable ? "list" : undefined}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          typing.current = true;
          onType(e.target.value);
        }}
        onFocus={() => items.length > 0 && setOpen(true)}
        onKeyDown={onKey}
      />
      {searchable && open && (items.length > 0 || empty) && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-40 mt-1 overflow-hidden rounded-xl border border-border bg-card shadow-lg"
        >
          {items.map((s, i) => (
            <li
              key={s.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                void pick(s);
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-4 py-2.5 text-sm ${i === active ? "bg-muted" : ""}`}
            >
              <span className="block">{s.main}</span>
              {s.secondary && <span className="block text-xs text-muted-foreground">{s.secondary}</span>}
            </li>
          ))}
          {items.length === 0 && <li className="px-4 py-3 text-sm text-muted-foreground">Nu am găsit niciun loc.</li>}
          <li aria-hidden="true" className="border-t border-border px-4 py-1.5 text-right text-[10px] text-muted-foreground">
            Powered by Google
          </li>
        </ul>
      )}
    </div>
  );
}

/** "Vezi pe hartă" under a place in the editor: lets the couple check the pin before sending. */
export function MapLink({ venue, address, city, placeId }: { venue: string; address: string; city: string; placeId: string }) {
  const url = mapsUrl({ venue, address, city, placeId });
  if (!url) return null;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-block text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
      Verifică în Google Maps ↗
    </a>
  );
}
