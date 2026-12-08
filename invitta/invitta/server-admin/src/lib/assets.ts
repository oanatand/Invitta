// Static images live in /public/images and are referenced by URL, so the strings stored in an
// invitation's content stay valid across builds.
export const IMG = {
  hero: "/images/hero.jpg",
  heroCouple: "/images/hero-couple.jpg",
  heroHands: "/images/hero-hands.jpg",
  /** The landing page photo: the couple by the black convertible. */
  heroLanding: "/images/hero-landing.jpg",
  floral: "/images/template-floral.jpg",
  ivory: "/images/template-ivory.jpg",
  modern: "/images/template-modern.jpg",
  italian: "/images/template-italian.jpg",
  blacktie: "/images/template-blacktie.jpg",
  tplMinimalIvory: "/images/tpl-minimal-ivory.jpg",
  tplItalianRomance: "/images/tpl-italian-romance.jpg",
  coverMinimalIvory: "/images/cover-minimal-ivory.jpg",
  coverItalianRomance: "/images/cover-italian-romance.jpg",
  coverBlackTie: "/images/cover-black-tie.jpg",
  coverFloralBeige: "/images/cover-floral-beige.png",
  galleryChateau: "/images/gallery-chateau.png",
  galleryCoupleWatercolor: "/images/gallery-couple-watercolor.png",
} as const;

/** Cover image per collection model. */
export const MODEL_IMAGES: Record<string, string> = {
  "minimal-ivory": "/images/gallery/g02.jpg",
  "italian-romance": "/images/gallery/g25.jpg",
  "black-tie": IMG.coverBlackTie,
  "floral-beige": "/images/gallery/g03.jpg",
  "midnight-garden": "/images/gallery/g05.jpg",
  "burgundy-seal": "/images/gallery/g15.jpg",
};

/** The couple's names are printed on every collection card; this is the tone that reads on each photo. */
const ON_PHOTO_LIGHT = "text-white [text-shadow:0_1px_16px_rgba(0,0,0,0.6)]";
const ON_PHOTO_DARK = "text-noir";
export const MODEL_CARD_TEXT: Record<string, string> = {
  "minimal-ivory": ON_PHOTO_DARK,
  "italian-romance": ON_PHOTO_LIGHT,
  "black-tie": ON_PHOTO_LIGHT,
  "floral-beige": ON_PHOTO_DARK,
  "midnight-garden": ON_PHOTO_LIGHT,
  "burgundy-seal": ON_PHOTO_LIGHT,
};

/** Which part of a (mostly portrait) cover stays visible in the 5:4 card crop. */
export const MODEL_IMAGE_POSITION: Record<string, string> = {
  "minimal-ivory": "50% 50%",
  "italian-romance": "50% 45%",
  "black-tie": "50% 42%",
  "floral-beige": "50% 52%",
  "midnight-garden": "50% 60%",
  "burgundy-seal": "50% 55%",
};

/** Dark veil over each model's photo behind the white hero text (light photos need more). */
export const MODEL_HERO_VEIL: Record<string, number> = {
  "minimal-ivory": 0.45,
  "italian-romance": 0.3,
  "black-tie": 0.25,
  "floral-beige": 0.2,
  "midnight-garden": 0.35,
  "burgundy-seal": 0.35,
};

/**
 * Images offered in the editor's gallery picker: the wedding photographs in /images/gallery (full size) with a
 * small copy of each in /images/gallery/thumbs for the picker window. Older pictures that invitations may
 * already use stay as files, but are no longer offered.
 */
export const GALLERY = [
  "/images/gallery/g01.jpg",
  "/images/gallery/g02.jpg",
  "/images/gallery/g03.jpg",
  "/images/gallery/g04.jpg",
  "/images/gallery/g05.jpg",
  "/images/gallery/g06.jpg",
  "/images/gallery/g07.jpg",
  "/images/gallery/g08.jpg",
  "/images/gallery/g09.jpg",
  "/images/gallery/g10.jpg",
  "/images/gallery/g11.jpg",
  "/images/gallery/g12.jpg",
  "/images/gallery/g13.jpg",
  "/images/gallery/g14.jpg",
  "/images/gallery/g15.jpg",
  "/images/gallery/g16.jpg",
  "/images/gallery/g17.jpg",
  "/images/gallery/g18.jpg",
  "/images/gallery/g19.jpg",
  "/images/gallery/g20.jpg",
  "/images/gallery/g21.jpg",
  "/images/gallery/g22.jpg",
  "/images/gallery/g23.jpg",
  "/images/gallery/g24.jpg",
  "/images/gallery/g25.jpg",
  "/images/gallery/g26.jpg",
  "/images/gallery/g27.jpg",
  "/images/gallery/g28.jpg",
  "/images/gallery/g29.jpg",
  "/images/gallery/g30.jpg",
  "/images/gallery/g31.jpg",
  "/images/gallery/g32.jpg",
  "/images/gallery/g33.jpg",
];

/** The small copy of a gallery picture (the picker window shows these, then stores the full-size path). */
export const galleryThumb = (src: string) => src.replace("/images/gallery/", "/images/gallery/thumbs/");
