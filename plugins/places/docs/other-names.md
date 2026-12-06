# Other names and a city from its state

A country's, state's or city's localization file also keeps its other names and where it is, which the Places plugin uses to count each name once and fill in a photo's city; its romanization and local script are the [Localizations plugin](../../localizations/docs/README.md)'s.

## Other names

A country, state or city can have **other names**: other ways the photos and places write it, such as `"United States"` and `"USA"` for `"United States of America"`. Its name wins over them. They're kept on its localization, as `"otherNames": ["United States", "USA"]` (left out when there are none), and matched ignoring case and spaces at the ends. Saving refuses another name that's already one of another country's (or city's), a name with other names of its own as another name, and other names for a name that's already another one's other name, so a name never wins over a name that wins over others. Other names are per type, so a state and a city can share a name without clashing. A place has no other names.

On the Places page, a country's or city's panel has **Other names** above its localization: pick another country (or city) from the list, or type one. **Save changes** saves them with the localization. The list then counts each other name as the name that wins, so its photos, places and cities move under it at once, and the panel says how many photos and places still write another name, with a link to Update Data. The Photo page's **City** and **Country** comboboxes, and a place's **City**, offer only the winning names too. The Localizations page keeps a country's or city's other names when saving its row.

The names are rewritten in the files, not only shown: **Places → Location Names** (`POST /api/places/location-names/preview`, then `POST /api/places/location-names`, the plugin's routes, answered by the host's `Places.LocationNames`) lists every photo file whose `country`, `state`, `city`, `customCountry`, `customState` or `customCity`, and every place file whose `country`, `state` or `city`, is another name, then saves them written as the name that wins, as [changes waiting for Commit](../../../docs/pending-changes.md). Only those fields change, and nothing is saved while any photo or place file can't be read. A new photo's EXIF country and city get the winning names when it's read (with the [camera overrides](../../camera-overrides/docs/README.md), after them). Removing another name doesn't change files already rewritten.

> **Frontend analogy:** it's a redirect map, like `{ "/old-path": "/new-path" }` in a router: the list follows the redirect as soon as it's saved, and Update Data rewrites the old links in the files themselves.

## A city from its state

Some photos have a state but no city because their state is a city too: Seoul and Busan are each a state and a city, and the EXIF often writes only the state. When a photo has a state but no city (neither `city` nor `customCity`), and the state is named like a city that has a localization (its name or one of its [other names](#other-names), ignoring case), the city is filled in with that city's name. A `customState` fills in `customCity`; otherwise the EXIF `state` fills in `city`. A photo with a custom state that isn't a city is left as it is, even when its EXIF state is one.

A new photo gets it when its EXIF is read, after the other names (`fillCity` in `be-pipeline/internal/github/statecity.go`). **Places → Location Names** fills it in on photos already saved, listing each one in its preview with the other names' changes before saving anything. A city counts once it has a localization, so a state named like a city no photo has yet needs **New → City** first.

> **Frontend analogy:** it's a default value, like `city ?? (isKnownCity(state) ? state : undefined)`, written into the data instead of computed on every render.

Saves of places and localizations go through one queue: each checks the others' names and parents, so a save made while another runs waits its turn (its button says **Queued…**, then **Saving…**) instead of racing it. A row already queued isn't queued again.

> **Frontend analogy:** it's TanStack Query's mutation `scope`: mutations sharing a scope ID run one after another, like awaiting each `fetch` in a loop instead of `Promise.all`.

Saves of places and localizations are counted by the sync button at the top right, like albums and tags, and show in the combined data store's `PLACES.json` and `LOCALIZATIONS.json` until a **Commit** writes them there.
