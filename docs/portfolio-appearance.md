# Portfolio Appearance

**Portfolio Appearance** changes how the portfolio looks without editing code: the page under **Publish** in the pipeline's sidebar (`/appearance`) picks its colors in light and in dark, its font (one of its own or any from Google Fonts) and how round its corners are, with a preview, its name or logo and how its homepage is laid out, and which of its views are main features, and the portfolio's next build has them.

It's for someone running their own copy of the site: the look is kept in their photo data, not in the code, so pulling a newer version of the code never conflicts with it. It's part of the pipeline and the portfolio themselves, not a plugin, so it can't be switched off; a plugin still decides where its own views go until the owner picks ([Main features](#main-features)).

## Picking a look

The page (`apps/client-pipeline/src/routes/appearance.tsx`, its parts in `src/components/appearance/`) is in two columns. The left third starts with a dropdown showing the open section's title, which switches between the page's sections, **Look**, **Homepage** and **Features**, then has that section's description and settings. The right two thirds are that section's preview, which stays in view while the settings scroll (it goes under them on a narrow screen). A new section is one more entry in `SECTIONS` in `AppearancePage.tsx`, with its settings and its preview.

**Look**'s settings are one accordion section each, and its preview is a mock of a portfolio page drawn with them in light and in dark:

- **Presets:** looks that fill in everything below. **Default** is the portfolio's own look, so picking it undoes a change.
- **Fonts:** a picker for the **Headers** (titles and headings, `h1` to `h6`) and one for the **Body** (all other text), each with three choices: **Default**, **Built-In** and **Google Font** ([Fonts](#fonts)).
- **Corners:** Square, Slight, Rounded or Very round.
- **Colors (Light)** and **Colors (Dark):** three colors each (**Background**, **Text** and **Accent**). A warning shows while the text's contrast with the background is under 4.5 to 1, the least WCAG asks of body text ([WCAG 2.2, Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).

Each change shows in the previews at once and is saved shortly after as a change waiting for Commit. The pipeline itself keeps its own look ([Theme](theme.md)).

## Main features

The **Features** section picks which of the portfolio's views are main features (the big tiles in the site menu and on the [homepage](portfolio-homepage.md)) and in what order, and which are secondary features, the small links under them, beside a sketch of the site menu with them placed. Each main feature has arrows to move it and **Make secondary**; each secondary one has **Make main**. Only the views of switched-on plugins are listed.

- **Until something is picked, each plugin decides:** Map, Timeline, Color and Grid are main, as their plugins say. The first change starts from that list, and **Back to the usual features** hands the choice back.
- **Once picked, the list is the whole answer.** A view not on it is secondary, including one a plugin added later. With none picked as main, the homepage shows the secondary features as its tiles, as it does when every main view's plugin is off.
- **A switched-off plugin keeps its place** in the list, and its view comes back there when it's switched on again.
- **On the portfolio,** the site menu and homepage read the list from the saved look (`apps/portfolio/src/utils/saved-look.ts`) and place every plugin's views by it (`placeViews` in `shared/utils/view-placement.ts`, which the section uses too). A view still shows only once it has something to show, such as Bio once a bio is written.

The pipeline can't read the plugins' portfolio manifests, so the section's list of views (`SITE_VIEWS` in `shared/utils/site-views.ts`) repeats each view's page, name and usual place. Its test reads the plugins' sources and fails when a view is missing from the list or placed differently, so a new plugin with a view adds one line there.

> **Frontend analogy:** it's a user-ordered nav config laid over the defaults: the saved array of route paths wins when it's there, and each route's own `main` and `order` metadata are only the fallback.

## The homepage

The **Homepage** section sets the site's name and lays the [homepage](portfolio-homepage.md) out, beside a sketch of the result:

- **Site name:** shown on the homepage, in the link back to it at the top of every page and in the site menu, and as the browser tab's title. Left empty, the portfolio keeps its own. Link previews still take their name from `apps/portfolio/photo-previews.ts`.
- **Logo:** a picture the homepage shows in the name's place, with the name as its alt text. **Upload a logo** puts it in R2 right away, as it is, so a PNG keeps its see-through background (`POST /api/appearance/logo`), and **Use the name instead** takes it off. It's drawn over photos on frosted glass, so a light logo with no background reads best.
- **Name and tiles line up on the:** left, center or right.
- **Feature tiles:** right under the name, or along the top or bottom of the screen with the name in the middle on its own.
- **Photo name:** where the showing photo's name and its map button go (bottom left, center or right, or top left), or **Off** to leave them out. The top right is the site menu's.

Each part left alone keeps its usual place, so with nothing picked the homepage is as it always was. The homepage and the home link read these from the saved look (`apps/portfolio/src/utils/site-look.ts`, `homepage-layout.ts`), and the build step writes the name into `index.html`'s `<title>`.

> **Frontend analogy:** the layout choices are variant props: three small enums that pick between sets of flexbox classes, the way a design system's `align="left"` does.

## Fonts

Each of the two pickers, **Headers** and **Body**, says where that part's font comes from:

- **Default:** Inter for the body, whose files the site ships with, and the same font as the body for the headers.
- **Built-In:** a font that needs nothing from anywhere else: Manrope, whose files the site ships with too, or one of four stacks of fonts already on a visitor's device (System, Serif, Rounded, Monospace; [Modern Font Stacks](https://modernfontstacks.com/)). Choosing Built-In picks Manrope until another is picked.
- **Google Font:** a field for the name of any font from [Google Fonts](https://fonts.google.com/), typed as it's listed there, such as Playfair Display. It's kept once the field is left or Enter is pressed. The pipeline loads the font too, so the previews draw with it, and a note says so when Google sends no font by that name, since a misspelled name would otherwise only fall back without a word.

Choosing Default or a built-in font takes that part's Google Font off. So a display font from Google can sit over a plain built-in body, or the other way round.

- **A Google Font has a fallback.** It goes first in the font list, ahead of the part's built-in font (for headers without one, the body's font), so the page reads in that until the Google Font arrives (`display=swap`), and for good if it never does.
- **Four weights are asked for:** 400, 500, 600 and 700, the ones the portfolio uses. A font with fewer sends what it has, and the browser picks the nearest ([CSS API](https://developers.google.com/fonts/docs/css2)).
- **A name is letters, digits and single spaces,** up to 60 characters, which the client, the backend and the build step each check, so a name can't carry anything else into the page's head or its CSS.
- **Visitors' browsers fetch the font from Google.** The build step adds a stylesheet link to `fonts.googleapis.com` and two preconnect hints, so each visit sends the visitor's IP address to Google ([Google Fonts privacy FAQ](https://developers.google.com/fonts/faq/privacy)). Default and the built-in fonts send nothing anywhere, so choose one of those for a site that must not.

The theme has a variable for each: `--font-body`, and `--font-headings`, which is the body's font until this sets it ([Portfolio theme](portfolio-theme.md)).

> **Frontend analogy:** it's the `<link href="https://fonts.googleapis.com/css2?family=…">` snippet Google Fonts gives you to paste into `<head>`, written for you at build time from two text fields, plus the `font-family` rule that uses it.

## From three colors to a theme

The portfolio's theme has about twenty color variables ([Portfolio theme](portfolio-theme.md)); a look picks three per side and the rest are worked out (`themeVars` in `shared/src/utils/appearance.ts`):

- Boxes, quiet fills, secondary text, lines and the focus outline are the text color mixed into the background by a fixed share each, with CSS's `color-mix()` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix)). The shares are picked so the default colors come out as the theme file has them.
- The text on the accent color is white or near-black, whichever has more contrast with it.
- The error red and the Graph's colors aren't picked, so they stay the theme file's.

The preview draws with the same function, by setting the variables on its own box, so it and the built site can't drift apart.

> **Frontend analogy:** it's a design-token generator, like a theme builder that derives a full palette from a brand color: three inputs in, the whole set of CSS variables out, and both the preview and the site consume the same output.

## On the portfolio

On the portfolio, the look's colors, fonts and corners are only a build step (`apps/portfolio/appearance.ts`, a Vite plugin in `vite.config.ts`). It reads the saved look and adds one `<style id="appearance">` to the head of `index.html`, and so to every page copied from it, with the links that load its Google Fonts when it has any. Its rules set the theme's variables with selectors that outrank the theme file's (`html:root:not(.dark)` and `html:root.dark` over `:root` and `.dark`), so they win wherever they land on the page.

- **Only what differs is written.** The default look writes nothing, and a look that changes the light colors alone leaves the dark ones to the theme file.
- **Nothing unchecked reaches the page.** The backend refuses a look whose colors aren't six-digit hex colors, whose font, corners or homepage choices aren't in its lists, whose logo isn't an https link, or whose Google Font names hold more than letters, digits and spaces, and the build step checks again (`isAppearance`) and leaves out a file that fails, so a hand-edited file can't put other CSS or markup in the page. The site's name is escaped before it goes into the page's title.
- **Locally:** `APPEARANCE.local.json` from `pnpm photos:local` wins over the committed file, and the dev server reads it again on each page load, so a look saved in the pipeline shows after a reload, before its Commit.

What a look doesn't reach is what the theme file doesn't either: colors over a photo, the map's pins and lines, and Photo Books pages ([What doesn't follow the theme](portfolio-theme.md#what-doesnt-follow-the-theme)).

## Where its code is

- `apps/be-pipeline`: `internal/appearance` checks a look (`Valid`), and `internal/httpapi/appearance.go` has the routes: `PUT` and `DELETE /api/appearance/site`, which save or remove it, and `POST /api/appearance/logo`. The look is one of the host's own kinds of photo data (`github.Appearance`). The lists of fonts, corner sizes and homepage choices in `internal/appearance` name the same IDs as the shared ones.
- `shared/utils`: the look's type, the presets, the fonts and corner sizes and the CSS a look becomes (`appearance.ts`), the changes the page's fields make (`appearance-fonts.ts`, `appearance-homepage.ts`) and the list of views (`site-views.ts`), with their tests.
- `apps/client-pipeline`: the page (`routes/appearance.tsx`, `AppearancePage`, `SectionSwitcher`), the Look section (`LookSettings`, `FontPicker`, `GoogleFontField`, `ModeColorFields`, `LookPreview`), the Homepage section (`HomepageSettings`, `LogoUpload`, `HomepagePreview`) and the Features section (`FeaturesSettings`, `FeaturePlacement`, `FeaturesPreview`), all in `src/components/appearance/`.
- `apps/portfolio`: the build step and its test (`appearance.ts`), and `src/utils/saved-look.ts`, which reads the saved look for what the site needs as it runs (`site-look.ts`, `portfolio-views.ts`).

Adding a font or a corner size is one entry in `FONTS` or `RADII` in `shared/utils/appearance.ts` and the same ID in the Go list. A web font added there, to ship with the site, also needs its files added to the portfolio, as Inter's and Manrope's `@fontsource-variable` imports in `styles.css` are (and to the pipeline's `styles.css`, for the previews); a Google Font needs neither.

## Its files

The look is one file, `appearance/site.json`, a kind of photo data of its own (`appearance`), which Commit combines into `appearance/APPEARANCE.json`:

```json
{
  "id": "site",
  "font": "serif",
  "headingFont": "manrope",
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
  "googleFonts": { "heading": "Playfair Display" }
}
```

`headingFont` and everything after `dark` are left out until they're picked. An uploaded logo's file is in R2 under `appearance/originals/`; taking the logo off leaves the file there.

With no file, the portfolio has its own theme.
