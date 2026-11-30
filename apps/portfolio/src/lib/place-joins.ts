import {
  BETWEEN,
  ONE_PLACE_RELATIONS,
  type PhotoPlace,
  type Place,
} from "@portfolio/lib/place-entries";

/**
 * The words a place can be joined to the place it's in with: the relations, and a comma. "between"
 * and "and" join two places a photo is between, not a place to the one it's in, so they're left out.
 */
export const JOIN_WORDS = [...ONE_PLACE_RELATIONS, ","];

/** A join word as a menu shows it, with the comma named. */
export function joinLabel(word: string): string {
  return word === "," ? ", (comma)" : word;
}

function byId(places: Place[], id: string | undefined): Place | undefined {
  return id ? places.find((place) => place.id === id) : undefined;
}

/** The word places in this one are joined to it with, unless they set their own: "in" by default. */
export function childJoin(parent: Place | undefined): string {
  return parent?.childRelation || "in";
}

/**
 * The word a place is joined to the place it's in with, such as "in" or ",": its own, or else its
 * parent's default for the places in it, or else "in".
 */
function joinWord(place: Place, places: Place[]): string {
  return place.parentRelation || childJoin(byId(places, place.parent));
}

/** The place and every place it's in, nearest first, stopping where a loop of parents comes back round. */
function chainUp(start: Place | undefined, places: Place[]): Place[] {
  const chain: Place[] = [];
  for (let at = start; at && !chain.includes(at); at = byId(places, at.parent)) chain.push(at);
  return chain;
}

/**
 * The word from the places for row `index`, when its place is one the place in the row before is
 * in, at any depth: the word of the place just under it on the way up. Undefined otherwise, so the
 * row keeps its own relation.
 */
function placesJoin(rows: PhotoPlace[], index: number, places: Place[]): string | undefined {
  const chain = rowChain(rows, index, places);
  const at = chain.findIndex((place) => place.id === rows[index]?.id);
  return at > 0 ? chain.slice(at - 1, at).map((below) => joinWord(below, places))[0] : undefined;
}

/** "and" for the row after one whose relation is "between", as in "Between Kiyo and Uta"; else undefined. */
function betweenJoin(rows: PhotoPlace[], index: number): string | undefined {
  return index > 0 && rows[index - 1]?.relation === BETWEEN.relation ? BETWEEN.join : undefined;
}

/**
 * The word row `index` is shown with in place of its relation menu: "and" after "between", else the
 * word from the places (see placesJoin); undefined when the row keeps its own relation.
 */
export function rowJoin(rows: PhotoPlace[], index: number, places: Place[]): string | undefined {
  return betweenJoin(rows, index) ?? placesJoin(rows, index, places);
}

/** Whether the first place is "between" and the second isn't chosen yet, so the phrase isn't whole. */
export function needsSecondPlace(rows: PhotoPlace[]): boolean {
  return rows[0]?.relation === BETWEEN.relation && !rows[1]?.id;
}

/**
 * The rows with the place after a "between" row given "and" as its relation, so the saved photo
 * reads "Between Kiyo and Uta" wherever its relations are read on their own, such as `{relation2}`.
 */
export function withBetweenJoin(rows: PhotoPlace[]): PhotoPlace[] {
  return rows.map((row, index) => {
    const join = betweenJoin(rows, index);
    return join && row.relation !== join ? { ...row, relation: join } : row;
  });
}

/** The place in the row before `index` and every place it's in; none for the first row. */
function rowChain(rows: PhotoPlace[], index: number, places: Place[]): Place[] {
  return index > 0 ? chainUp(byId(places, rows[index - 1]?.id), places) : [];
}

/**
 * How a place reads with every place it's in, such as "Geunjeongmun Gate, Gyeongbokgung Palace":
 * its name, then its word (or else its parent's default) and its parent, then each place above with
 * its word. Just the name without a parent.
 */
export function chainPhrase(
  name: string,
  parentRelation: string,
  parent: Place | undefined,
  places: Place[],
): string {
  const chain = chainUp(parent, places);
  const words = chain.map((place, index) => {
    const below = chain[index - 1];
    return below ? joinWord(below, places) : parentRelation || childJoin(place);
  });
  return chain.reduce((text, place, index) => joined(text, words[index] ?? "", place.name), name);
}

/**
 * The word before each row's place: "and" after "between", from the places when it's one the place
 * before is in, else the row's own.
 */
function rowWords(rows: PhotoPlace[], places: Place[]): string[] {
  return rows.map((row, index) => rowJoin(rows, index, places) ?? row.relation);
}

/** One place after the text before it: ", Queens" after a comma, else " in Queens". */
function joined(text: string, word: string, name: string): string {
  if (word === ",") return `${text}, ${name}`;
  return [text, word, name].filter(Boolean).join(" ");
}

/**
 * The photo's places as a phrase, such as "In Gyeongbokgung Palace by Geunjeongmun Gate" or "In
 * Astoria, Queens", naming each by its place's name, or its ID when it isn't a place.
 */
export function placePhrase(
  rows: PhotoPlace[],
  places: Place[],
  names: ReadonlyMap<string, string>,
): string {
  const words = rowWords(rows, places);
  const phrase = rows.reduce(
    (text, row, index) =>
      row.id ? joined(text, words[index] ?? "", names.get(row.id) ?? row.id) : text,
    "",
  );
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}
