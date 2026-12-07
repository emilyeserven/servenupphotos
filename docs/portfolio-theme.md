# Portfolio theme

The portfolio's look (every color, the font and how round corners are) is the CSS variables in one file, `apps/portfolio/src/theme.css`, so a copy of the site is restyled by changing that file and nothing else.

`styles.css` imports it and hands each variable to Tailwind (`@theme inline`), which is what makes classes such as `bg-background`, `text-muted-foreground` and `rounded-lg` follow it ([Tailwind theme variables](https://tailwindcss.com/docs/theme)). The names are shadcn/ui's, so a theme made with a shadcn theme builder pastes straight in ([shadcn/ui theming](https://ui.shadcn.com/docs/theming)). The pipeline has its own look, which this file doesn't change ([Theme](theme.md)).

To change the colors, font and corners without editing the file, the [Appearance plugin](../plugins/appearance/docs/README.md) picks them in the pipeline's Settings and writes them over this file's values when the site is built. Edit the file itself for anything it doesn't offer.

## The variables

`:root` holds the light colors and `.dark` the dark ones, which apply while a visitor's [Color theme](portfolio-settings.md) is dark. Change a color in both. A variable ending in `-foreground` is the text drawn on the color it's named for, so the two need enough contrast with each other.

- `--font-body`: the font of all text. A new font also needs its `@import` in `styles.css`, where Manrope's is.
- `--font-headings`: the font of titles and headings (every `h1` to `h6`); the text font unless it's set apart.
- `--radius`: how round corners are. Buttons, cards and menus work theirs out from it.
- `--background`, `--foreground`: the page and its text.
- `--card`, `--popover`: boxes on the page and menus over it, map popups included.
- `--primary`: the main buttons and the chosen choice of a control.
- `--secondary`, `--muted`, `--accent`: quieter fills: lesser buttons, the placeholder behind a loading photo, and the hovered row of a menu. `--muted-foreground` is the gray of dates, counts and other secondary text, the most used color on the site after the page's own.
- `--destructive`: errors.
- `--border`, `--input`, `--ring`: lines around boxes, around inputs, and the focus outline.
- `--chart-1` to `--chart-5`, `--series-1` to `--series-8`: the Graph plugin's colors. The series colors are picked to stay apart for colorblind eyes, so check a replacement set the same way.

## What doesn't follow the theme

Some colors stay the same on purpose, whatever the theme:

- **Over a photo:** the photo viewer, captions and buttons drawn on a photo are white on black, since a photo's surround shouldn't tint it.
- **On the map:** pins, clusters, trip lines and areas are drawn on CARTO's light or dark basemap (`shared/utils/map-theme.ts`), so their colors are picked against it, not the page.
- **Photo Books:** a book's pages and the paper-colored backdrop behind them are the book's own.
- **A photo's colors:** the Color view's swatches and wheel show the colors photos have.

> **Frontend analogy:** it's design tokens. Components never name a color, only a role (`muted`, `primary`), and this one file says what each role looks like, the way a design system's token JSON feeds every component.
