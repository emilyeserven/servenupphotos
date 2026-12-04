import type { CombinedData } from "#queries/photos";
import { type CombinedPhoto, currentPhotos } from "#utils/group-photos";
import { photoGpsSource } from "#utils/photo-map";
import { relationUses } from "#utils/relation-uses";
import {
  type Localization,
  type LocalizationType,
  localizationId,
  type Place,
  savedPlaces,
} from "@servenup/shared/utils/place-entries";
import { textOf } from "@servenup/shared/utils/values";

/** One country, city, place or relation word to localize, with how many photos list it. */
export interface LocalizationRow {
  id: string;
  type: LocalizationType;
  name: string;
  /** Where it is, such as a city's country, or the country a relation word is for; empty when not known. */
  detail: string;
  photos: number;
  /** Its saved localization, when there is one. */
  saved?: Localization;
}

/** The city or country a photo shows: the custom one written on the Photo page, or else its EXIF one. */
export function shownField(photo: CombinedPhoto, field: "city" | "state" | "country"): string {
  const custom = { city: photo.customCity, state: photo.customState, country: photo.customCountry }[
    field
  ];
  return textOf(custom) || textOf(photo[field]);
}

/** How many photos list each place, by ID. */
export function placePhotoCounts(photos: CombinedPhoto[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const photo of photos) {
    for (const id of new Set(savedPlaces(photo.places).map((place) => place.id))) {
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  return counts;
}

/** A row for each name, counted once per photo that lists it, keyed by ID. */
class RowSet {
  readonly rows = new Map<string, LocalizationRow>();

  /** Adds a row for name, or gives the one there a detail if it has none; returns it. */
  add(id: string, type: LocalizationType, name: string, detail = "") {
    const row = this.rows.get(id) ?? { id, type, name, detail, photos: 0 };
    row.detail ||= detail;
    this.rows.set(id, row);
    return row;
  }

  /** Counts a photo that shows the country or city name, adding its row. */
  addPhoto(type: LocalizationType, name: string, detail = "") {
    if (name) this.add(localizationId(type, name), type, name, detail).photos++;
  }
}

/** Adds a row for the country and city each photo shows, counting the photos. */
function addPhotos(set: RowSet, photos: CombinedPhoto[]) {
  for (const photo of photos) {
    const country = shownField(photo, "country");
    const state = shownField(photo, "state");
    set.addPhoto("country", country);
    set.addPhoto("state", state, country);
    set.addPhoto("city", shownField(photo, "city"), state || country);
  }
}

/** Adds a row for each place, with how many photos list it. */
function addPlaces(set: RowSet, places: Place[], photos: CombinedPhoto[]) {
  const counts = placePhotoCounts(photos);
  for (const place of places) {
    const id = localizationId("place", place.name, place.id);
    set.add(id, "place", place.name, place.description).photos = counts.get(place.id) ?? 0;
  }
}

/** Adds a row for each relation word the photos use in each country (see relationUses). */
function addRelations(set: RowSet, photos: CombinedPhoto[]) {
  for (const use of relationUses(photos)) {
    set.add(use.id, "relation", use.word, use.country).photos = use.photos;
  }
}

/**
 * Every country and city the photos show, every place, and every relation word the photos use in
 * each country, each with its saved localization and
 * how many photos list it, then localizations saved for ones no longer listed, sorted by name.
 */
export function localizationRows(
  photos: CombinedPhoto[],
  places: Place[],
  localizations: Localization[],
): LocalizationRow[] {
  const set = new RowSet();
  addPhotos(set, photos);
  addPlaces(set, places, photos);
  addRelations(set, photos);
  for (const saved of localizations) set.add(saved.id, saved.type, saved.name, saved.country);
  return [...set.rows.values()]
    .map((row) => ({ ...row, saved: localizations.find((l) => l.id === row.id) }))
    .toSorted((a, b) => a.name.localeCompare(b.name));
}

/** The photos the combined lists have, at the pull request's head or else on the base branch; none until they're read. */
export function shownPhotos(data: CombinedData | undefined): CombinedPhoto[] {
  return (data && currentPhotos(data)?.photos) ?? [];
}

/**
 * How many photos list each place, by ID, among the photos that can't go on the map: no EXIF GPS
 * position, and none from their places. Giving one of those places a GPS position puts them there.
 */
export function unmappedPlacePhotos(photos: CombinedPhoto[], places: Place[]): Map<string, number> {
  const unmapped = photos.filter((photo) => photoGpsSource(photo, places).kind === "none");
  return placePhotoCounts(unmapped);
}
