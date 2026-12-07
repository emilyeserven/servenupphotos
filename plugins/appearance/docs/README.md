# Appearance

The **Appearance** plugin (`plugins/appearance/`) changes how the portfolio looks without editing code: **Settings → Appearance** in the pipeline picks its colors in light and in dark, its font and how round its corners are, with a preview, and which of its views are main features, and the portfolio's next build has them.

It's for someone running their own copy of the site: the look is kept in their photo data, not in the code, so pulling a newer version of the code never conflicts with it. It was the first plugin whose `vite.ts` reads a file its own Settings page saves.

## Picking a look

**Settings → Appearance** (`/settings/appearance`, `client-pipeline/src/components/AppearanceSettings.tsx`) has:

- **Start from:** presets that fill in everything below. **Default** is the portfolio's own look, so picking it undoes a change.
- **Font:** Manrope, which the site ships with, or one of four stacks of fonts already on a visitor's device (System, Serif, Rounded, Monospace), so nothing more is downloaded ([Modern Font Stacks](https://modernfontstacks.com/)).
- **Corners:** Square, Slight, Rounded or Very round.
- **Light colors** and **Dark colors:** three colors each (**Background**, **Text** and **Accent**), beside a small mock of a portfolio page drawn with them. A warning shows while the text's contrast with the background is under 4.5 to 1, the least WCAG asks of body text ([WCAG 2.2, Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).

Each change shows in the previews at once and is saved shortly after as a change waiting for Commit. The pipeline itself keeps its own look ([Theme](../../../docs/theme.md)).

## Main features

The **Features** card on the same page picks which of the portfolio's views are main features (the big tiles in the site menu and on the [homepage](../../../docs/portfolio-homepage.md)) and in what order, and which are secondary features, the small links under them. Each main feature has arrows to move it and **Make secondary**; each secondary one has **Make main**. Only the views of switched-on plugins are listed.

- **Until something is picked, each plugin decides:** Map, Timeline, Color and Grid are main, as their plugins say. The first change starts from that list, and **Back to the usual features** hands the choice back.
- **Once picked, the list is the whole answer.** A view not on it is secondary, including one a plugin added later. With none picked as main, the homepage shows the secondary features as its tiles, as it does when every main view's plugin is off.
- **A switched-off plugin keeps its place** in the list, and its view comes back there when it's switched on again.
- **On the portfolio,** the plugin's manifest hands the list to the site as `mainViews`, and the site menu and homepage place every plugin's views by it (`placeViews` in the root `shared/utils/view-placement.ts`, which the card uses too). A view still shows only once it has something to show, such as Bio once a bio is written.

The pipeline can't read the portfolio parts' manifests, so the card's list of views (`SITE_VIEWS` in `shared/src/utils/site-views.ts`) repeats each view's page, name and usual place. Its test reads the plugins' sources and fails when a view is missing from the list or placed differently, so a new plugin with a view adds one line there.

> **Frontend analogy:** it's a user-ordered nav config laid over the defaults: the saved array of route paths wins when it's there, and each route's own `main` and `order` metadata are only the fallback.

## From three colors to a theme

The portfolio's theme has about twenty color variables ([Portfolio theme](../../../docs/portfolio-theme.md)); a look picks three per side and the rest are worked out (`themeVars` in `shared/src/utils/appearance.ts`):

- Boxes, quiet fills, secondary text, lines and the focus outline are the text color mixed into the background by a fixed share each, with CSS's `color-mix()` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix)). The shares are picked so the default colors come out as the theme file has them.
- The text on the accent color is white or near-black, whichever has more contrast with it.
- The error red and the Graph's colors aren't picked, so they stay the theme file's.

The preview draws with the same function, by setting the variables on its own box, so it and the built site can't drift apart.

> **Frontend analogy:** it's a design-token generator, like a theme builder that derives a full palette from a brand color: three inputs in, the whole set of CSS variables out, and both the preview and the site consume the same output.

## On the portfolio

The portfolio part is only a build step (`portfolio/vite.ts`), like [Analytics](../../analytics/docs/README.md)'s. It reads the saved look and adds one `<style id="appearance">` to the head of `index.html`, and so to every page copied from it. Its rules set the theme's variables with selectors that outrank the theme file's (`html:root:not(.dark)` and `html:root.dark` over `:root` and `.dark`), so they win wherever they land on the page.

- **Only what differs is written.** The default look writes nothing, and a look that changes the light colors alone leaves the dark ones to the theme file.
- **Nothing unchecked reaches the page.** The backend refuses a look whose colors aren't six-digit hex colors or whose font or corners aren't in its lists, and the build step checks again (`isAppearance`) and leaves out a file that fails, so a hand-edited file can't put other CSS or markup in the page.
- **Locally:** `APPEARANCE.local.json` from `pnpm photos:local` wins over the committed file, and the dev server reads it again on each page load, so a look saved in the pipeline shows after a reload, before its Commit.
- **Switched off:** the production build leaves the plugin's `vite.ts` out ([The portfolio](../../../docs/plugin-architecture.md#the-portfolio)), so the site goes back to its theme file. The saved look stays where it is.

What a look doesn't reach is what the theme file doesn't either: colors over a photo, the map's pins and lines, and Photo Books pages ([What doesn't follow the theme](../../../docs/portfolio-theme.md#what-doesnt-follow-the-theme)).

## Its parts

- `be-pipeline/`: registers the plugin and its routes, `PUT` and `DELETE /api/appearance/site`, which check the look (`appearance.go`) and save or remove it. The lists of fonts and corner sizes there name the same IDs as the shared part's.
- `shared/`: the look's type, the presets, the fonts and corner sizes, the CSS a look becomes and the list of views, with their tests.
- `client-pipeline/`: the Settings page (`AppearancePage`), its look card's parts (`AppearanceEditor`, `ModeColorFields`, `LookPreview`) and its Features card (`FeaturesCard`, `FeaturePlacement`).
- `portfolio/`: the build step and its test, and the manifest, which reads the saved look (`src/utils/saved-look.ts`) for what the site needs as it runs.

Adding a font or a corner size is one entry in `FONTS` or `RADII` in the shared part and the same ID in the Go list. A web font also needs its files added to the portfolio, as Manrope's `@fontsource-variable/manrope` import in `styles.css` is.

## Its files

The look is one file, `appearance/site.json`, a data kind of the plugin's own (`appearance`), which Commit combines into `appearance/APPEARANCE.json`:

```json
{
  "id": "site",
  "font": "serif",
  "radius": "small",
  "light": { "background": "#f6f1e7", "text": "#2b2620", "accent": "#8a4b2a" },
  "dark": { "background": "#1c1a17", "text": "#ede6d8", "accent": "#d9a066" },
  "mainViews": ["/map", "/timeline", "/albums", "/grid"]
}
```

`mainViews` is left out until main features are picked.

With no file, the portfolio has its own theme. The file stays as it is while the plugin is off.
