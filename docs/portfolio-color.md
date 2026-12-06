# Portfolio Color

How the portfolio reads each photo's saved colors, and the color filters and color sorts on the [Grid page](#on-the-grid-page). The Color page, which shows the photos on a color wheel, is the [Color plugin](../plugins/color/docs/README.md).

## A photo's colors

The portfolio reads each photo's `colors`, which the pipeline saves (see [Data model](data-model.md)): its 12 hue buckets and the lightness histogram of its blacks, grays and whites. The histogram is split into five shades by CIELAB lightness, a fifth each: **black** (under 20), **dark gray**, **gray**, **light gray** and **white** (80 and up). A photo's colors are worked out in `utils/photo-colors.ts` as shares of the whole photo, so the 12 hues and 5 shades add up to 100% (`Photo.palette`, biggest first). Its **vividness** is its saved mean CIELAB chroma, rounded (`Photo.vividness`): 0 for a gray photo, about 20 to 30 for an ordinary colorful one, and 50 or more for a very vivid one. Its **peak vividness** is its saved `peakChroma`, the chroma its most vivid tenth reaches (`Photo.peakVividness`), so a mostly muted photo with a small vivid part, such as a red door on a gray street, scores high on peak but low on average. Photos saved before `peakChroma` was added use their average for peak until Update Data's **Colors** reads them again. Photos without `colors` don't match a color or a vividness above 0.

## Color filters

These are on the [Grid page](#on-the-grid-page); the [Color page](../plugins/color/docs/README.md) keeps only the vividness ones, behind **Filters**. The swatches filter by one color (`?color=orange`, `?color=dark gray`; **All** clears it): the 12 hues, six to a row, then the 5 shades on a row of their own below a line. How a photo matches the color is picked under them (`utils/color-match.ts`), and each swatch's tooltip says how many photos it shows that way. A swatch that would show none is crossed out with an X and can't be picked, unless it's already the filter from a link, so it can still be cleared:

- **Largest only** (the default): the color is the biggest part of the photo.
- **At least…** (`?match=threshold`): the color is at least a share of the whole photo, 30% unless the slider beside it changes it, from 5% to 95% in steps of 5 (`?min=15`, left out at 30%; `DEFAULT_PERCENT` in `utils/color-search.ts`).

**Average / Peak** picks which vividness the views and the slider use (`?measure=peak`, left out for average, except on the Color page, where peak is the default and left out). A **Vividness at least** slider hides the photos less vivid than it, from 0 (every photo, left out of the URL) to 100 in steps of 5 (`?vivid=20`), and the swatches' counts only count the photos it leaves. These are read and applied in `utils/color-search.ts`, which the Grid page shares.

## On the Grid page

The Grid's **Show filters** panel has a **Visuals** button (`components/visuals-picker.tsx`) after **Gear & settings**, as every other view with filters does (see [Portfolio Filters](portfolio-filters.md)), like **When**: closed, it shows only a dot of the picked color and how many of its filters are set. It opens a picker (`components/visuals-picker-parts.tsx` has its sections) with a list on the left of **Color**, **Color threshold**, **Vividness** and **Orientation**, each with what it's set to under its name (such as "Blue", "At least 30%", "Peak · 40+" or "Vertical"), and **Clear visuals** under them while any of them is set. The right side shows the chosen section, with a line on what it's for. Color threshold and Vividness also have an (i) button beside that line, like the Graph page's presets (`components/info-button.tsx`, shown by `PickerPart`'s `info`), which shows or hides what each of their choices does in a panel to the right of the controls (under them on a phone), widening the picker; it starts hidden and stays on as you move between sections:

- **Color**: the small swatches; picking the chosen one again clears it.
- **Color threshold** (how much of the picked color a photo needs): a list of **Largest only** (the picked color is the photo's biggest share) and **At least…** (it covers at least the share set on the slider, even when another color is bigger). The slider shows under the list only while At least… is chosen.
- **Vividness**: a list of **Average** (how vivid the whole photo is) and **Peak** (how vivid its most vivid tenth is), and the slider under it for the least of it a photo needs.
- **Orientation**: a list of Horizontal, Vertical and Square (see [Camera filters](portfolio-filters/camera-filters.md)), each counting the photos the color filters leave.

The picker opens on the first of Color, Vividness and Orientation that's set, and on Color when none is. The swatches count only the photos of the chosen orientation. It stays open while you pick, and keeps 16px from the screen's edges on a phone. On a phone the list folds up above the controls, like **Gear & settings**: a button naming the chosen section and what it's set to opens it, and picking a section closes it again. It uses the same URL keys as above, counting the photos the Grid's other filters leave. Its color, vividness and orientation filters count toward the filter button's number, and its clear X clears them, as does the **Visuals** button's own. Photos without saved colors don't match a color or a vividness above 0. With **Show info** on, each tile also shows its color bar (`components/color-bar.tsx`): each color as wide as its share, the biggest three named under it.

The Grid's **Sort** menu has **Color** (`?sort=color`) and **Vividness** (`?sort=vivid`) after the date sorts (`utils/grid-sort.ts`, `utils/color-sort.ts`), each **Ascending** (the default) or **Descending** (`?order=desc`), switched with the arrow on the **Sort** button:

- **Color**, with no color picked: by each photo's largest color, nudged toward whichever neighboring color it has more of so the colors run smoothly into each other, and newest first where they tie. Ascending runs red, orange, yellow, green, blue and on to rose, then the photos that are mostly shades, from black to white; descending runs the other way. With a color picked, it sorts by that color's share instead: ascending puts the most of it first, descending the least.
- **Vividness**: ascending puts the least vivid first, descending the most vivid, by the measure picked.

**Then by** adds the other one as a secondary sort, with its own **Ascending** or **Descending** (`?secondary=vivid` or `?secondary=color`, `?secondaryOrder=desc`). The main sort then groups the photos and the secondary sorts within each group: a color sort groups by each photo's largest color (or, with a color picked, by 10% bands of its share), and a vividness sort groups by bands of 10 vividness points. Changing the sort clears it. Photos without saved colors come after the rest, newest first.

> **Frontend analogy:** each photo's `colors` is precomputed like a build-time asset hash: the pipeline does the pixel work once, and the page only filters and sorts numbers it already has.
