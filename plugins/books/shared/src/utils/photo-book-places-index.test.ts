import assert from "node:assert/strict";
import { test } from "node:test";
import type { GeneratedPage } from "#utils/photo-book-generated";
import { type IndexEntry, entryCount, placesIndex } from "#utils/photo-book-places-index";
import type { CaptionLists } from "@servenup/shared/utils/caption-template";
import type { Place } from "@servenup/shared/utils/place-entries";

const place = (id: string, name: string, parent?: string): Place => ({
  id,
  name,
  description: "",
  parent,
});

const lists: CaptionLists = {
  places: [
    place("palace", "Gyeongbokgung"),
    place("gate", "Geunjeongmun Gate", "palace"),
    place("seoul-place", "Seoul"),
    place("bridge", "Golden Gate Bridge"),
  ],
  localizations: [
    {
      id: "place-palace",
      type: "place",
      name: "Gyeongbokgung",
      romanization: "Gyeongbokgung",
      pronunciation: "",
      localScript: "경복궁",
    },
    {
      id: "city-seoul",
      type: "city",
      name: "Seoul",
      romanization: "Seoul",
      pronunciation: "",
      localScript: "서울",
    },
  ],
  names: { albums: new Map(), tags: new Map(), genres: new Map() },
};

const seoulGate = {
  country: "South Korea",
  state: "Seoul",
  city: "Seoul",
  places: [
    { relation: "", id: "gate" },
    { relation: "in", id: "seoul-place" },
  ],
};
const bridge = {
  country: "United States",
  state: "California",
  customCity: "San Francisco",
  city: "Sausalito",
  places: [{ relation: "", id: "bridge" }],
};
const busan = { country: "South Korea", city: "Busan", placeName: "Haeundae Beach" };

/** The entries as indented lines, to compare whole trees at a glance. */
function lines(entries: IndexEntry[], depth = 0): string[] {
  return entries.flatMap((e) => [
    `${"  ".repeat(depth)}${e.name}`,
    ...lines(e.children, depth + 1),
  ]);
}

test("a Places Index lists every place under the places it's in, alphabetically", () => {
  const index = placesIndex([seoulGate, bridge, busan], lists, { kind: "places-index" });
  assert.deepEqual(lines(index), [
    "South Korea",
    "  Busan",
    "    Haeundae Beach",
    "  Seoul",
    "    Gyeongbokgung",
    "      Geunjeongmun Gate",
    "United States",
    "  California",
    "    San Francisco",
    "      Golden Gate Bridge",
  ]);
  assert.equal(entryCount(index), 10);
  assert.equal(index[0]?.key, "country:South Korea");
  assert.equal(index[0]?.children[0]?.children[0]?.key, "placeName:Haeundae Beach");
});

test("a Places Index can follow the book's order and stop at a level", () => {
  const index = placesIndex([seoulGate, bridge, busan], lists, {
    kind: "places-index",
    order: "book",
    depth: "city",
  });
  assert.deepEqual(lines(index), [
    "South Korea",
    "  Seoul",
    "  Busan",
    "United States",
    "  California",
    "    San Francisco",
  ]);
});

test("a hidden entry's places move up into the entry above it", () => {
  const index = placesIndex([seoulGate, bridge], lists, {
    kind: "places-index",
    hidden: ["state:California", "place:palace", "country:South Korea"],
  });
  assert.deepEqual(lines(index), [
    "Seoul",
    "  Geunjeongmun Gate",
    "United States",
    "  San Francisco",
    "    Golden Gate Bridge",
  ]);
});

test("a Places Index writes names localized and US states abbreviated when it says to", () => {
  const index = placesIndex([seoulGate, bridge], lists, {
    kind: "places-index",
    localized: true,
    stateAbbreviations: true,
  });
  assert.deepEqual(lines(index), [
    "South Korea",
    "  서울 (Seoul)",
    "    경복궁 (Gyeongbokgung)",
    "      Geunjeongmun Gate",
    "United States",
    "  CA",
    "    San Francisco",
    "      Golden Gate Bridge",
  ]);
});

test("a Places Index writes names in Latin letters, their own script, or both either way round", () => {
  const written = (names: GeneratedPage["names"]) =>
    lines(placesIndex([seoulGate], lists, { kind: "places-index", names, depth: "city" }))[1];
  assert.equal(written("localRomanized"), "  서울 (Seoul)");
  assert.equal(written("romanizedLocal"), "  Seoul (서울)");
  assert.equal(written("local"), "  서울");
  assert.equal(written("romanized"), "  Seoul");
  assert.equal(written("namedLocal"), "  Seoul (서울)");
  assert.equal(written(undefined), "  Seoul");
  // Without its own script, a name is written in Latin letters whatever the style.
  const gate = placesIndex([seoulGate], lists, { kind: "places-index", names: "local" });
  assert.equal(lines(gate).at(-1), "      Geunjeongmun Gate");
  // As named keeps the name as the place has it, not its romanization.
  const named = { ...lists, places: [place("palace", "Gyeongbokgung Palace")] };
  const palace = { country: "South Korea", places: [{ relation: "", id: "palace" }] };
  const index = placesIndex([palace], named, { kind: "places-index", names: "namedLocal" });
  assert.equal(lines(index).at(-1), "  Gyeongbokgung Palace (경복궁)");
});

test("a photo missing its state goes under the state its city is in on other photos", () => {
  const withState = { country: "Japan", state: "Hyōgo", city: "Kobe" };
  const without = { country: "Japan", city: "Kobe", places: [{ relation: "", id: "bridge" }] };
  const index = placesIndex([withState, without], lists, { kind: "places-index" });
  assert.deepEqual(lines(index), ["Japan", "  Hyōgo", "    Kobe", "      Golden Gate Bridge"]);
});

test("a state and a city of the same name are one entry, named as the city", () => {
  const egypt = (state: string, city: string, id: string) => ({
    country: "Egypt",
    state,
    city,
    places: [{ relation: "", id }],
  });
  const photos = [
    { country: "Egypt", city: "Cairo", places: [{ relation: "", id: "bridge" }] },
    egypt("Cairo", "Al Khalifa", "palace"),
    egypt("Cairo", "Cairo", "gate"),
  ];
  const index = placesIndex(photos, lists, { kind: "places-index" });
  assert.deepEqual(lines(index), [
    "Egypt",
    "  Cairo",
    "    Al Khalifa",
    "      Gyeongbokgung",
    "    Golden Gate Bridge",
    "    Gyeongbokgung",
    "      Geunjeongmun Gate",
  ]);
  assert.equal(index[0]?.children[0]?.key, "state:Cairo");
  // Hiding it by either key lifts everything in it up to Egypt.
  for (const hidden of [["state:Cairo"], ["city:Cairo"]]) {
    const lifted = placesIndex(photos, lists, { kind: "places-index", hidden, depth: "city" });
    assert.deepEqual(lines(lifted), ["Egypt", "  Al Khalifa"]);
  }
});

test("photos without a location add nothing", () => {
  assert.deepEqual(placesIndex([{}, { places: [] }], lists, { kind: "places-index" }), []);
});
