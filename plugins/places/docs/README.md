# Places plugin

The Places plugin (`plugins/places/`) holds the pipeline's Places, Location Names and Bulk Places pages, so **Settings → Plugins → Places** can switch them off. It's on by default, since it was part of the pipeline before plugins. Places, cities, states and countries, their localizations and areas are kept next to the photos, albums and tags, and the portfolio shows each photo's places and writes places, cities and countries the way its **Script display** setting on the portfolio's Settings page says (see [On the portfolio](on-the-portfolio.md)).

## What's in it

- **`client-pipeline`** (`@servenup/places-client-pipeline`): the **Places** entry in the sidebar's **Organize** section (`components/PlacesNavItem.tsx`, in the `sidebar.organize` slot), with **Location Names** and **Bulk Places** in its submenu. Its pages are file routes in `src/routes/places/`:
  - `/places`: the [Places](places.md) list and edit panel.
  - `/places/location-names`: rewrites the countries, states and cities by the name that wins ([Other names](other-names.md)).
  - `/places/bulk-places`: [Bulk places](bulk-places.md).
- **`be-pipeline`**: registers the plugin, with the `map-pin` icon on its Settings tile, and its data kind, each photo's places (`places-photos/<photo id>.json`, combined into `PLACESPHOTOS.json`, a `PhotoKey` kind; see [Where a photo's places are kept](a-photos-places.md#where-a-photos-places-are-kept)). It also answers [Bulk Places](bulk-places.md)' and [Location Names](other-names.md)' routes (`tools.go`): `POST /api/places/bulk-places/pick` and `POST /api/places/photos-by-name`, which the plugin works out itself from the host's photo files, and the saves, `POST /api/places/bulk-places` and `POST /api/places/location-names` (with its `/preview`), which it hands to the host's `Places` service ([the Go contract](../../../docs/plugin-architecture.md)). The host keeps those saves because it keeps the place files and checks a new place the same way wherever it's made, and because a new upload's location goes through the same location names. The place and localization routes the Places pages and the Photo page use (`GET /api/places`, `PUT /api/places/<id>`, `/api/places/<id>/area`, `/api/localizations/…`) and the place files are still the host's.

> **Frontend analogy:** the plugin owns the page's routes the way a feature owns its API hooks, but the writes go through the host's one mutation for place files, so every place is validated in one spot.

The old addresses still open the pages: `/location-names` and `/bulk-places` redirect to the plugin's, as do the old Update Data links.

The [Maps plugin](../../maps/docs/README.md) and the [Localizations plugin](../../localizations/docs/README.md) require Places, so switching Places off switches the Map and Localizations off too, and with the Map [Trips](../../trips/docs/README.md), which requires Maps.

> **Frontend analogy:** like moving a group of routes into a lazily loaded feature module: the URLs and screens stay the same, but the module, its sidebar link and its code chunk are only loaded while its feature flag is on. `Requires` is a peer dependency: Maps can't load without Places.

## With the plugin off

The sidebar has no **Places** entry, and the plugin's pages say **Page not found**. The places themselves are untouched: the place, localization and places-photos files stay, the Photo page's place fields still show and save a photo's places, and Commit still combines them.

## Parts

Each part of Places has its own file here; how names are written locally is the [Localizations plugin](../../localizations/docs/README.md)'s:

- [Places, adding a country, state or city, and connecting words](places.md)
- [A place's GPS position](gps-position.md)
- [Inferred places](inferred-places.md)
- [Areas](areas.md)
- [A photo's places, its custom GPS position and moving the pin](a-photos-places.md)
- [Suggest a location](suggest-a-location.md)
- [Places listed by city or country](places-by-city.md)
- [Place hierarchy and city](place-hierarchy.md)
- [Other names and a city from its state](other-names.md)
- [On the portfolio](on-the-portfolio.md)
