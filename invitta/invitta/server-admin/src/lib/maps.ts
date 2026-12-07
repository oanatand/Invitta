/**
 * Google Maps helpers.
 * - Place search in the editor needs NEXT_PUBLIC_GOOGLE_MAPS_API_KEY (Maps JavaScript API + Places API (New)).
 *   Without it the location fields stay plain text inputs.
 * - The "open in Google Maps" link needs no key: it works from the picked place id, or from the typed text.
 */
export const GOOGLE_MAPS_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";

export type PickedPlace = { venue: string; address: string; city: string; placeId: string };

/** A link that opens the place in Google Maps (app on phones). Null when there is nothing to look up. */
export function mapsUrl(p: { venue?: string; address?: string; city?: string; placeId?: string }): string | null {
  const query = [p.venue, p.address, p.city].map((s) => (s ?? "").trim()).filter(Boolean).join(", ");
  if (!query) return null;
  const url = new URL("https://www.google.com/maps/search/");
  url.searchParams.set("api", "1");
  url.searchParams.set("query", query);
  if (p.placeId) url.searchParams.set("query_place_id", p.placeId);
  return url.toString();
}

/** The same place as a map that can be shown inside the invitation. */
export function mapsEmbedUrl(p: { venue?: string; address?: string; city?: string }): string | null {
  const query = [p.venue, p.address, p.city].map((s) => (s ?? "").trim()).filter(Boolean).join(", ");
  if (!query) return null;
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed&hl=ro`;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
let loading: Promise<any> | null = null;

/** Loads the Google Maps script once and resolves the Places library (new API). */
export function loadPlaces(): Promise<any> {
  if (!GOOGLE_MAPS_KEY) return Promise.reject(new Error("no-key"));
  if (loading) return loading;
  loading = new Promise((resolve, reject) => {
    const w = window as any;
    const ready = () => w.google.maps.importLibrary("places").then(resolve, reject);
    if (w.google?.maps?.importLibrary) return void ready();
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_KEY)}&loading=async&language=ro&v=weekly`;
    s.async = true;
    s.onload = ready;
    s.onerror = () => {
      loading = null;
      reject(new Error("load-failed"));
    };
    document.head.appendChild(s);
  });
  return loading;
}

const part = (components: any[], type: string): string =>
  components.find((c) => c.types?.includes(type))?.longText ?? "";

/** Splits a Google place into the three fields of the editor. */
export function toPickedPlace(place: any): PickedPlace {
  const c: any[] = place.addressComponents ?? [];
  const route = part(c, "route");
  const number = part(c, "street_number");
  const city = part(c, "locality") || part(c, "administrative_area_level_2") || part(c, "administrative_area_level_1");
  const country = part(c, "country");
  return {
    venue: place.displayName ?? "",
    address: [route, number].filter(Boolean).join(" ") || (place.formattedAddress ?? "").split(",")[0] || "",
    city: [city, country].filter(Boolean).join(", "),
    placeId: place.id ?? "",
  };
}
