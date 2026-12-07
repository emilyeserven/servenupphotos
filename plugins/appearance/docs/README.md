# Appearance

The **Appearance** plugin (`plugins/appearance/`) changes how the portfolio looks without editing code: **Settings → Appearance** in the pipeline picks its colors in light and in dark, its font (one of its own or any from Google Fonts) and how round its corners are, with a preview, its name or logo and how its homepage is laid out, and which of its views are main features, and the portfolio's next build has them.

It's for someone running their own copy of the site: the look is kept in their photo data, not in the code, so pulling a newer version of the code never conflicts with it. It was the first plugin whose `vite.ts` reads a file its own Settings page saves.

## Picking a look

**Settings → Appearance** (`/settings/appearance`, `client-pipeline/src/components/AppearanceSettings.tsx`) has:

- **Start from:** presets that fill in everything below. **Default** is the portfolio's own look, so picking it undoes a change.
- **Fonts:** one picker. Manrope, whose files the site ships with, and four stacks of fonts already on a visitor's device (System, Serif, Rounded, Monospace) need nothing from anywhere else ([Modern Font Stacks](https://modernfontstacks.com/)); **Google Font** is the last choice ([Google Fonts](#google-fonts)).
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

## The homepage

The **Homepage** card sets the site's name and lays the [homepage](../../../docs/portfolio-homepage.md) out, beside a sketch of the result:

- **Site name:** shown on the homepage, in the link back to it at the top of every page and in the site menu, and as the browser tab's title. Left empty, the portfolio keeps its own. Link previews still take their name from `apps/portfolio/photo-previews.ts`.
- **Logo:** a picture the homepage shows in the name's place, with the name as its alt text. **Upload a logo** puts it in R2 right away, as it is, so a PNG keeps its see-through background (`POST /api/appearance/logo`), and **Use the name instead** takes it off. It's drawn over photos on frosted glass, so a light logo with no background reads best.
- **Name and tiles line up on the:** left, center or right.
- **Feature tiles:** right under the name, or along the top or bottom of the screen with the name in the middle on its own.
- **Photo name:** where the showing photo's name and its map button go (bottom left, center or right, or top left), or **Off** to leave them out. The top right is the site menu's.

Each part left alone keeps its usual place, so with nothing picked the homepage is as it always was. The manifest hands these to the site as `siteLook`, which the homepage and the home link read (`apps/portfolio/src/utils/site-look.ts`, `homepage-layout.ts`), and the build step writes the name into `index.html`'s `<title>`.

> **Frontend analogy:** the layout choices are variant props: three small enums that pick between sets of flexbox classes, the way a design system's `align="left"` does.

## Google Fonts

Choosing **Google Font** in the **Fonts** picker opens two fields under it, which take the name of any font from [Google Fonts](https://fonts.google.com/), typed as it's listed there, such as Playfair Display:

- **Font for text** is for all of the portfolio's text.
- **Font for headings** is for titles and headings alone (`h1` to `h6`), so a display font can sit over plain body text. Left empty, headings use the text's font.

Each is kept once its field is left or Enter is pressed, and an empty field takes the font off. The pipeline loads the font too, so the previews draw with it, and a note says so when Google sends no font by that name, since a misspelled name would otherwise only fall back without a word.

- **The font chosen before is the fallback.** The look keeps the built-in font that was chosen before Google Font; the Google Font goes first in the font list and that one after it, so the page reads in it until the Google Font arrives (`display=swap`), and for good if it never does. Choosing a built-in font again takes the Google Fonts off.
- **Four weights are asked for:** 400, 500, 600 and 700, the ones the portfolio uses. A font with fewer sends what it has, and the browser picks the nearest ([CSS API](https://developers.google.com/fonts/docs/css2)).
- **A name is letters, digits and single spaces,** up to 60 characters, which the client, the backend and the build step each check, so a name can't carry anything else into the page's head or its CSS.
- **Visitors' browsers fetch the font from Google.** The build step adds a stylesheet link to `fonts.googleapis.com` and two preconnect hints, so each visit sends the visitor's IP address to Google ([Google Fonts privacy FAQ](https://developers.google.com/fonts/faq/privacy)). The built-in fonts send nothing anywhere, so choose one of those for a site that must not.

The theme has a variable for each: `--font-body`, and `--font-headings`, which is the body's font until this sets it ([Portfolio theme](../../../docs/portfolio-theme.md)).

> **Frontend analogy:** it's the `<link href="https://fonts.googleapis.com/css2?family=…">` snippet Google Fonts gives you to paste into `<head>`, written for you at build time from two text fields, plus the `font-family` rule that uses it.

## From three colors to a theme

The portfolio's theme has about twenty color variables ([Portfolio theme](../../../docs/portfolio-theme.md)); a look picks three per side and the rest are worked out (`themeVars` in `shared/src/utils/appearance.ts`):

- Boxes, quiet fills, secondary text, lines and the focus outline are the text color mixed into the background by a fixed share each, with CSS's `color-mix()` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix)). The shares are picked so the default colors come out as the theme file has them.
- The text on the accent color is white or near-black, whichever has more contrast with it.
- The error red and the Graph's colors aren't picked, so they stay the theme file's.

The preview draws with the same function, by setting the variables on its own box, so it and the built site can't drift apart.

> **Frontend analogy:** it's a design-token generator, like a theme builder that derives a full palette from a brand color: three inputs in, the whole set of CSS variables out, and both the preview and the site consume the same output.

## On the portfolio

The portfolio part is only a build step (`portfolio/vite.ts`), like [Analytics](../../analytics/docs/README.md)'s. It reads the saved look and adds one `<style id="appearance">` to the head of `index.html`, and so to every page copied from it, with the links that load its Google Fonts when it has any. Its rules set the theme's variables with selectors that outrank the theme file's (`html:root:not(.dark)` and `html:root.dark` over `:root` and `.dark`), so they win wherever they land on the page.

- **Only what differs is written.** The default look writes nothing, and a look that changes the light colors alone leaves the dark ones to the theme file.
- **Nothing unchecked reaches the page.** The backend refuses a look whose colors aren't six-digit hex colors, whose font, corners or homepage choices aren't in its lists, whose logo isn't an https link, or whose Google Font names hold more than letters, digits and spaces, and the build step checks again (`isAppearance`) and leaves out a file that fails, so a hand-edited file can't put other CSS or markup in the page. The site's name is escaped before it goes into the page's title.
- **Locally:** `APPEARANCE.local.json` from `pnpm photos:local` wins over the committed file, and the dev server reads it again on each page load, so a look saved in the pipeline shows after a reload, before its Commit.
- **Switched off:** the production build leaves the plugin's `vite.ts` out ([The portfolio](../../../docs/plugin-architecture.md#the-portfolio)), so the site goes back to its theme file. The saved look stays where it is.

What a look doesn't reach is what the theme file doesn't either: colors over a photo, the map's pins and lines, and Photo Books pages ([What doesn't follow the theme](../../../docs/portfolio-theme.md#what-doesnt-follow-the-theme)).

## Its parts

- `be-pipeline/`: registers the plugin and its routes, `PUT` and `DELETE /api/appearance/site`, which check the look (`appearance.go`, `site.go`) and save or remove it, and `POST /api/appearance/logo` (`logo.go`). The lists of fonts, corner sizes and homepage choices there name the same IDs as the shared part's.
- `shared/`: the look's type, the presets, the fonts and corner sizes, the CSS a look becomes and the list of views, with their tests.
- `client-pipeline/`: the Settings page (`AppearancePage`), its look card's parts (`AppearanceEditor`, `GoogleFontField`, `ModeColorFields`, `LookPreview`), its Homepage card (`HomepageCard`, `LogoUpload`, `HomepagePreview`) and its Features card (`FeaturesCard`, `FeaturePlacement`).
- `portfolio/`: the build step and its test, and the manifest, which reads the saved look (`src/utils/saved-look.ts`) for what the site needs as it runs.

Adding a font or a corner size is one entry in `FONTS` or `RADII` in the shared part and the same ID in the Go list. A web font added there, to ship with the site, also needs its files added to the portfolio, as Manrope's `@fontsource-variable/manrope` import in `styles.css` is; a Google Font needs neither.

## Its files

The look is one file, `appearance/site.json`, a data kind of the plugin's own (`appearance`), which Commit combines into `appearance/APPEARANCE.json`:

```json
{
  "id": "site",
  "font": "serif",
  "radius": "small",
  "light": { "background": "#f6f1e7", "text": "#2b2620", "accent": "#8a4b2a" },
  "dark": { "background": "#1c1a17", "text": "#ede6d8", "accent": "#d9a066" },
  "mainViews": ["/map", "/timeline", "/albums", "/grid"],
  "siteName": "Atelier Nord",
  "logo": {
    "url": "https://cdn.example/appearance/originals/1a2b3c4d5e6f-logo.png",
    "width": 640,
    "height": 200
  },
  "homepage": { "photoName": "bottom-right", "align": "left", "tiles": "bottom" },
  "googleFonts": { "body": "Inter", "heading": "Playfair Display" }
}
```

Everything after `dark` is left out until it's picked. An uploaded logo's file is in R2 under `appearance/originals/`; taking the logo off leaves the file there.

With no file, the portfolio has its own theme. The file stays as it is while the plugin is off.
