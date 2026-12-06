import { TripStrips, tripStripPhotos } from "#components/TripStrips";
import type { PortfolioPluginManifest } from "@servenup/portfolio/src/utils/plugin-manifest";

/**
 * Trips: each Trip's page (`src/routes/albums/trips/`, at the `/albums/trips/<id>` it claims), and
 * the Albums page's Trips section of strips linking to them (`docs/trip-pages.md`).
 */
const manifest: PortfolioPluginManifest = {
  id: "trips",
  albums: { photos: tripStripPhotos, Section: TripStrips },
};

export default manifest;
