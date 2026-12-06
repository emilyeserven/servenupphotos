import { queryOptions, skipToken } from "@tanstack/react-query";
import { transitJson, transitResponse } from "#queries/transit-log";
import type { TripTransitLine } from "#queries/trip-lines";
import { requestJson } from "@servenup/client-pipeline/src/queries/request";

/** A spot as [longitude, latitude]. */
export type Spot = [number, number];

/**
 * A bus, subway or train line OpenStreetMap maps, usually one direction of one route, as
 * `GET /api/transit/lines` answers it.
 */
export interface TransitLine extends TripTransitLine {
  /** OpenStreetMap's kind of route, such as "subway". */
  kind: string;
  /** Where the line starts, when mapped. */
  from?: string;
  /** Where it ends, when mapped. */
  to?: string;
}

/**
 * Where lines and their tracks are looked up: OpenStreetMap through its Overpass servers,
 * Transitland, which gathers the timetables transit agencies publish (it needs an API key), or
 * Japan's rail map ("mlit", MLIT's railway data), or a country's OpenStreetMap rail map ("osmrail",
 * downloaded once from Geofabrik); both rail maps find routes that change lines too.
 */
export type RouteSource = "overpass" | "transitland" | "mlit" | "osmrail";

/**
 * Where one look-up goes: the source picked, or a country's OpenStreetMap bus map ("osmbus", read
 * from the same download as its rail map) for a bus while a rail map is picked.
 */
export type LookupSource = RouteSource | "osmbus";

/** What a hop's look-ups ask about: how it was travelled, and its first and last spots. */
export interface HopAsk {
  mode: string;
  from: Spot;
  to: Spot;
}

/**
 * The query string that asks Transitland or a rail map for a line from there, or nothing for
 * OpenStreetMap's Overpass servers.
 */
function sourceParam(source: LookupSource | "named" | undefined): string {
  return source && source !== "overpass" ? `&source=${source}` : "";
}

/** The look-up's spots as the query string writes them. */
function spotParams({ from, to }: Pick<HopAsk, "from" | "to">): string {
  return new URLSearchParams({ from: from.join(","), to: to.join(",") }).toString();
}

/**
 * The lines of the hop's kind whose track passes near both its spots, from OpenStreetMap through
 * the Overpass API (which the backend asks at most once a second), from Transitland, or from a
 * downloaded rail or bus map. What the backend says it searched is kept beside it
 * (`transitSearchedQuery`).
 */
export function transitLinesQuery(ask: HopAsk | undefined, source: LookupSource) {
  return queryOptions({
    queryKey: ["transit", "lines", ask, source],
    // Only run once the hop's kind is known; until then the query is turned off.
    queryFn: async ({ client }) => {
      const url = `/api/transit/lines?mode=${encodeURIComponent(ask!.mode)}&${spotParams(ask!)}${sourceParam(source)}`;
      const { data, headers } = await transitResponse<TransitLine[]>(url);
      client.setQueryData(transitSearchedQuery(ask, source).queryKey, searchedOf(headers));
      return data;
    },
    retry: false,
    staleTime: Infinity,
  });
}

/**
 * What the backend searched for a lines look-up, such as "OpenStreetMap's bus map of South Korea
 * (4210 bus routes, …): 12 pass within 500 m of the first end and 0 within 500 m of the last"; ""
 * when its answer didn't say, as a backend older than the page doesn't. Set by
 * `transitLinesQuery`, never fetched itself.
 */
export function transitSearchedQuery(ask: HopAsk | undefined, source: LookupSource) {
  return queryOptions<string>({
    queryKey: ["transit", "searched", ask, source],
    queryFn: skipToken,
    staleTime: Infinity,
  });
}

/** The answer's X-Transit-Searched header, read back from its escaping; "" with none. */
function searchedOf(headers: Headers): string {
  const raw = headers.get("x-transit-searched");
  if (!raw) return "";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

/** A station or stop on a line, where a hop can get on or off. */
export interface TransitStop {
  name: string;
  latitude: number;
  longitude: number;
}

/** A line's stations or stops, in the order it runs, from where the line was found. */
export function transitStopsQuery({ id, source }: TripTransitLine) {
  return queryOptions({
    queryKey: ["transit", "stops", id, source],
    queryFn: () =>
      transitJson<TransitStop[]>(`/api/transit/lines/${id}/stops?${sourceParam(source).slice(1)}`),
    retry: false,
    staleTime: Infinity,
  });
}

/** A station or stop found by name, as `GET /api/transit/stations` answers it. */
export interface TransitStation {
  /** Its name, such as "博多", and its English one when it has another, such as "Hakata". */
  name: string;
  nameEn?: string;
  latitude: number;
  longitude: number;
  /** How far it is from the spot it was looked for near. */
  km: number;
}

/**
 * The service a station search asks: Photon (photon.komoot.io, a fast name search over
 * OpenStreetMap's data) or OpenStreetMap's Overpass servers, which tell subway and train stations
 * apart but are often slow.
 */
export type StationSource = "photon" | "overpass";

/** What a station search asks: the kind of line, the name typed, a spot it's near, and where. */
export interface StationAsk {
  mode: string;
  name: string;
  near: Spot;
  source: StationSource;
}

/**
 * The stations or stops of the kind whose name has the name typed, near the spot (within about 100 km on Photon, 30 km on Overpass), from
 * OpenStreetMap's data through the source picked.
 */
export function transitStationsQuery({ mode, name, near, source }: StationAsk) {
  const params = new URLSearchParams({ mode, q: name, near: near.join(","), source });
  return queryOptions({
    queryKey: ["transit", "stations", mode, name, near, source],
    queryFn: () => transitJson<TransitStation[]>(`/api/transit/stations?${params}`),
    retry: false,
    staleTime: Infinity,
  });
}

/** One line of a rail map route that changed lines, with its stretch of the track. */
export interface TrackRide {
  /** The line alone, whose stops are its own. */
  line: TransitLine;
  path: Spot[];
  /** The station it changed lines at, at the end of this ride; left out on the last. */
  change?: TransitStop;
}

/** A line's track between two spots, and the lines a rail map route rode in turn. */
export interface Track {
  path: Spot[];
  /** Each line ridden in order, from a rail map route that changed lines; left out for one line. */
  rides?: TrackRide[];
}

/** The line's track between two spots, each point [longitude, latitude], from where it was found. */
export function fetchTrack({ id, source }: TripTransitLine, from: Spot, to: Spot): Promise<Track> {
  return transitJson<Track>(
    `/api/transit/lines/${id}/track?${spotParams({ from, to })}${sourceParam(source)}`,
  );
}

/** What loading a map is doing, in the order a first download goes through them. */
export type MapLoadStep =
  | "checking"
  | "waiting"
  | "connecting"
  | "downloading"
  | "reading"
  | "saving"
  | "failed";

/**
 * A rail or bus map being downloaded or read, or one that failed lately, as
 * `GET /api/trips/transit/downloads` lists it.
 */
export interface MapDownload {
  /** The map's name, such as "OpenStreetMap's bus map of South Korea". */
  map: string;
  step: MapLoadStep;
  /** What it's doing, in a sentence, such as "Reading the bus routes (pass 3 of 5 over the 312 MB extract)". */
  detail: string;
  /** The file being downloaded, once it's asked for. */
  url?: string;
  /** How much of the file has been downloaded, or read while reading, in bytes. */
  bytes: number;
  /** The file's size in bytes; left out while it isn't known. */
  total?: number;
  /** How fast the step has gone so far, in bytes a second. */
  rate?: number;
  /** How long the whole load, and its step, have taken so far. */
  seconds: number;
  stepSeconds: number;
  /** Why it failed, when step is "failed". */
  error?: string;
}

/**
 * The rail and bus maps being downloaded or read, asked every second while active (while a look-up
 * runs), so the page can show how far a first download has got.
 */
export function transitDownloadsQuery(active: boolean) {
  return queryOptions({
    queryKey: ["transit", "downloads"],
    queryFn: () => requestJson<MapDownload[]>("/api/trips/transit/downloads"),
    enabled: active,
    refetchInterval: active ? 1000 : false,
    retry: false,
  });
}
