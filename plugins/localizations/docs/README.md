# Localizations plugin

The Localizations plugin (`plugins/localizations/`) holds the pipeline's Localizations page and **Update Data → Localizations**, where you note how countries, states, cities, places and relation words are written and said where they are, so **Settings → Plugins → Localizations** can switch them off. It's on by default, since it was part of the pipeline before plugins, and it requires the [Places plugin](../../places/docs/README.md), whose countries, cities and places it localizes.

## What's in it

- **`client-pipeline`** (`@servenup/localizations-client-pipeline`):
  - **Localizations** in the sidebar's **Organize** section (`components/LocalizationsNavItem.tsx`, in the `sidebar.organize` slot), opening `/localizations`, the [Localizations](localizations.md) page (`src/routes/localizations/`).
  - **Update Data → Localizations** (`/update-data/localizations`), through the manifest's `updateDataSections`, so it's listed after the pipeline's own Update Data subpages: [Update Data → Localizations](update-data.md) (`components/LocalizationFillCard.tsx`, `utils/localization-prompt.ts`, `utils/localization-answer.ts`).
- **`portfolio`** (`@servenup/localizations-portfolio`): the Settings page's **Script display** ([Script display on the portfolio](on-the-portfolio.md)), in the `settings.script-display` slot, and `scriptDisplay: true` on its manifest, which lets the portfolio write names other than in English.
- **`be-pipeline`**: registers the plugin, with the `languages` icon on its Settings tile, and `Requires` Places.

The page was under Places (`/places/localizations`) before, and before that at `/localizations`; the Places address redirects here.

> **Frontend analogy:** it's the translation editor of an i18n setup split into its own lazily loaded module: the message files stay in the repo either way, but the screens for editing them only load while the module's feature flag is on.

## What stays in the pipeline and Places

A localization file (`localizations/<id>.json`, combined into `localizations/LOCALIZATIONS.json`) also keeps a country's, state's or city's [other names and where it is](../../places/docs/other-names.md), which Places and reading a new photo's EXIF rely on. So the files, their save route (`PUT /api/localizations/<id>`), the row and field components the Places panels, the Photo page and Trips share (`components/localization-row.tsx`, `localization-fields.tsx`, `localization-drafts.ts`) are still the host's. The romanization, local pronunciation and local script fields they draw show only while this plugin is on: its manifest's `localizesNames` is read by the host's `useNamesLocalized` (`hooks/use-names-localized.ts`), so `LocalizationFields`, the Photo page's **Localize** button beside a place and a Trip stop's **Localized names** draw nothing while it's off. Other names and where a city or state is stay, since Places needs them.

## With the plugin off

The sidebar has no **Localizations** entry, `/localizations` says **Page not found**, and Update Data has no Localizations subpage. The Places panels, the Photo page's places and Trip stops have no localization fields. The localization files are untouched, Commit still combines them, and the portfolio's Settings page has no Script display, so every name there shows in English.

## Parts

- [The Localizations page and relation words](localizations.md)
- [Update Data → Localizations](update-data.md)
- [Script display on the portfolio](on-the-portfolio.md)
