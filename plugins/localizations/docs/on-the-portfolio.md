# Script display on the portfolio

The portfolio's [Settings page](../../../docs/portfolio-settings.md) has a **Script display** setting above the color theme, in the `settings.script-display` slot (`portfolio/src/components/ScriptDisplaySetting.tsx`): English, Romanized, Phonetic or Native, remembered in the visitor's browser (English until they pick). Every place, city and country the portfolio shows (Timeline, Table, Map, Grid and the photo viewer) is written that way:

| Script display | Shows                   | Such as    |
| -------------- | ----------------------- | ---------- |
| English        | the name                | Tokyo      |
| Romanized      | the romanization        | Tōkyō      |
| Phonetic       | the local pronunciation | とうきょう |
| Native         | the local script        | 東京       |

When the chosen way isn't saved for a name, it shows the most native way that is saved short of it, down to the name: Native with no local script shows the pronunciation, else the romanization, else the name. Countries and cities are matched to their localization by name, and places by the place's ID.

With the plugin off, its portfolio part isn't in the build: the Settings page has no Script display, and every name shows in English, whatever a visitor picked before (`ScriptDisplayProvider`'s `choosable`, from the manifest's `scriptDisplay`). The choice stays in their browser for when it's back on.

> **Frontend analogy:** it's i18n with a fallback chain, like `i18next`'s `fallbackLng`: each name has up to four “translations”, and a missing one falls back to the next one along instead of showing nothing.
