import { textOf } from "#utils/values";
import committedLocalizations from "@servenup/photo-data/localizations/LOCALIZATIONS.json";
import committedPlaces from "@servenup/photo-data/places/PLACES.json";

/**
 * How place, city and country names are written: as named in English, romanized, as they're said
 * locally (such as furigana), or in their local script (such as hangeul or kanji).
 */
export type ScriptDisplay = "english" | "romanized" | "phonetic" | "native";

/** Every Script Display, least to most native, as the menu lists them. */
export const SCRIPT_DISPLAYS: readonly ScriptDisplay[] = [
  "english",
  "romanized",
  "phonetic",
  "native",
];

/** A name written each way a visitor can choose. */
export type Localized = Record<ScriptDisplay, string>;

/** A place from PLACES.json, which photos list by ID. */
export interface Place {
  id: string;
  name: string;
  description?: string;
  /** The ID of the less specific place this one is in, such as the palace a gate is in. */
  parent?: string;
  /** The city and country it's in, or "" when it doesn't say; older places don't have them. */
  city?: string;
  country?: string;
  /** The state, province or prefecture it's in, between the city and the country. */
  state?: string;
  /** The place's GPS position in decimal degrees, for photos whose EXIF has none. */
  latitude?: number;
  longitude?: number;
  /** Whether the GPS position is exactly where photos given the place were taken, such as a station. */
  exactLocation?: boolean;
  /** The word between it and the place it's in on a photo, such as "in" or ","; missing for the parent's childRelation. */
  parentRelation?: string;
  /** The word between each place in it and it, unless that place sets its own; missing for "in". */
  childRelation?: string;
}

/**
 * One entry of LOCALIZATIONS.json: how a country, city or place is written and said where it is, or
 * how a relation word, such as "near", is written in one country.
 */
interface Localization {
  id: string;
  type: "country" | "state" | "city" | "place" | "relation";
  name: string;
  romanization?: string;
  pronunciation?: string;
  localScript?: string;
  /**
   * Other names a country, state or city goes by, such as "United States" for the United States of
   * America, which the portfolio counts as this one.
   */
  otherNames?: string[];
  /** The country a relation word is written this way in. */
  country?: string;
}

/** The PLACES.local.json or other local combined file `pnpm photos:local` makes, when it's there. */
export function localFile<T>(files: Record<string, T[]>): T[] | undefined {
  const local = Object.values(files)[0];
  return local && local.length > 0 ? local : undefined;
}

// Like ALLPHOTOS.local.json, these are git-ignored and only there locally; a glob doesn't fail
// when they're missing.
const places: Place[] =
  localFile(
    import.meta.glob<Place[]>("@servenup/photo-data/places/PLACES.local.json", {
      eager: true,
      import: "default",
    }),
  ) ?? (committedPlaces as Place[]);

const localizations: Localization[] =
  localFile(
    import.meta.glob<Localization[]>(
      "@servenup/photo-data/localizations/LOCALIZATIONS.local.json",
      {
        eager: true,
        import: "default",
      },
    ),
  ) ?? (committedLocalizations as Localization[]);

/** The place with the ID, from PLACES.json. */
export function placeById(id: string | undefined): Place | undefined {
  return places.find((place) => place.id === id);
}

/**
 * The place with the ID and every place it's in, most specific first, leaving out IDs that aren't
 * places. A loop of parents stops where it comes back round.
 */
export function placeAncestry(id: string | undefined, passed: Place[] = []): Place[] {
  const place = placeById(id);
  if (!place || passed.includes(place)) return passed;
  return placeAncestry(place.parent, [...passed, place]);
}

function key(type: Localization["type"], name: string): string {
  return `${type}:${name.trim().toLowerCase()}`;
}

/** A relation word's key in one country. */
function relationKey(word: string, country: string): string {
  return `${key("relation", word)}:${country.trim().toLowerCase()}`;
}

/**
 * Where a localization is found: a country or city by its name, a place by its own ID (which the
 * pipeline puts in the localization's), and a relation word by the word and its country.
 */
function lookupKey(l: Localization): string {
  if (l.type === "place") return l.id;
  return l.type === "relation" ? relationKey(l.name, l.country ?? "") : key(l.type, l.name);
}

const byKey = new Map(localizations.map((l) => [lookupKey(l), l]));

/** A place's localization ID, as the pipeline makes it. */
function placeKey(placeId: string): string {
  return `place-${placeId}`.slice(0, 100).replace(/-+$/, "");
}

/** The localization field each way after English reads, least to most native. */
const FIELDS: [ScriptDisplay, "romanization" | "pronunciation" | "localScript"][] = [
  ["romanized", "romanization"],
  ["phonetic", "pronunciation"],
  ["native", "localScript"],
];

/**
 * The name written each way. A way with nothing saved for it falls back to the next less native
 * way that has something, so the most native one available, up to the chosen one, is shown.
 */
function localized(name: string, found: Localization | undefined): Localized {
  const written = unlocalized(name);
  let last = name;
  for (const [script, field] of FIELDS) {
    last = textOf(found?.[field]) || last;
    written[script] = last;
  }
  return written;
}

/** Each country, state and city's other names, by type and name, to the name they go by. */
const byOtherName = new Map(
  localizations.flatMap((l) => (l.otherNames ?? []).map((other) => [key(l.type, other), l.name])),
);

/**
 * The name a country, state or city goes by: the one LOCALIZATIONS.json lists it under when the
 * name is one of its **Other names**, such as "United States of America" for "United States", or
 * else the name as it is. Photos under either name are then shown, listed and filtered as one.
 */
export function mainName(type: "country" | "state" | "city", name: string): string {
  return byOtherName.get(key(type, name)) ?? name;
}

/** A country or city's name written each way, from LOCALIZATIONS.json, under its main name. */
export function localizeName(type: "country" | "state" | "city", name: string): Localized {
  const main = mainName(type, name);
  return localized(main, byKey.get(key(type, main)));
}

/**
 * A relation word, such as "near", written each way for photos in the country, or null when it has
 * no localization there. A way can have `{place}` where the place goes, such as `{place}の近く`.
 */
export function localizeRelation(word: string, country: string | null): Localized | null {
  if (!country) return null;
  const found =
    byKey.get(relationKey(word, country)) ??
    byKey.get(relationKey(word, mainName("country", country)));
  return found ? localized(word, found) : null;
}

/** A place's name written each way, from LOCALIZATIONS.json. */
export function localizePlace(place: Place): Localized {
  return localized(place.name, byKey.get(placeKey(place.id)));
}

/** A trip stop's name, its own localized names and the saved place it is, as a Trip page has them. */
export interface StopNaming {
  name: string;
  /** The saved place's ID, whose localization fills the names the stop doesn't write. */
  place?: string;
  romanization?: string;
  pronunciation?: string;
  localScript?: string;
}

/**
 * A trip stop's name written each way: its own localized names, or else its saved place's from
 * LOCALIZATIONS.json, each falling back to the next less native way as a place's do.
 */
export function localizeStop(stop: StopNaming): Localized {
  const placed = stop.place ? byKey.get(placeKey(stop.place)) : undefined;
  const merged: Partial<Localization> = {};
  for (const [, field] of FIELDS) merged[field] = textOf(stop[field]) || textOf(placed?.[field]);
  return localized(stop.name, merged as Localization);
}

/** The same text every way, for names with no localization to look up. */
function unlocalized(value: string): Localized {
  return { english: value, romanized: value, phonetic: value, native: value };
}

/** Each way written by `write`, from the parts written that way. */
export function mapLocalized<T>(
  parts: T,
  write: (parts: T, script: ScriptDisplay) => string,
): Localized {
  return Object.fromEntries(
    SCRIPT_DISPLAYS.map((script) => [script, write(parts, script)]),
  ) as Localized;
}
