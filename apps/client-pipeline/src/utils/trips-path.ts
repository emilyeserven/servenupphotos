/**
 * Where an old Trip Lines path under `/trip-lines/` (given without it) opens now that the Trips
 * plugin has the pages under `/trips/`: a Trip's page `trips/<id>` at `/trips/trip/<id>`, and a
 * day's pages, such as `2026-09-22/route`, at the same path under `/trips/`.
 */
export function tripsPath(rest: string): string {
  const trip = rest.match(/^trips\/(.+)$/);
  return trip ? `/trips/trip/${trip[1]}` : `/trips/${rest}`;
}
