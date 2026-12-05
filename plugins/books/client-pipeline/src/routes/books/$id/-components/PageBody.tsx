import { PhotoSlot } from "#routes/books/$id/-components/PhotoSlot";
import { SlotCaption } from "#routes/books/$id/-components/SlotCaption";
import { TextBody } from "#routes/books/$id/-components/TextBody";
import { type BookPageProps } from "#routes/books/$id/-utils/page-types";
import { PageLayout } from "@servenup/shared/components/photo-book/page-layout";
import { pageName } from "@servenup/shared/components/photo-book/page-parts";
import { type PageParts } from "@servenup/shared/components/photo-book/page-parts";

type BodyProps = Pick<
  BookPageProps,
  | "page"
  | "index"
  | "number"
  | "repeated"
  | "photos"
  | "captionFor"
  | "actions"
  | "layouts"
  | "sides"
  | "side"
  | "printWidth"
  | "noTitles"
  | "placesIndexFor"
  | "printOffsets"
>;

/** The other pages in the book with the slot's photo; none for a page left out. */
function alsoOn(photo: string, number: number | null, repeated: Map<string, number[]>): number[] {
  if (number === null) return [];
  return (repeated.get(photo) ?? []).filter((n) => n !== number);
}

/** The page's photo places and captions, each wired to the page's actions. */
function pageParts(props: BodyProps): PageParts {
  const { page, index, number, repeated, photos, captionFor, actions, printWidth } = props;
  return {
    title:
      page.title === null || (props.noTitles && page.layout !== "text") ? null : (
        <input
          aria-label={`${pageName(page)} title`}
          value={page.title}
          placeholder="TITLE"
          onChange={(event) => actions.onTitle(event.target.value)}
          className="w-full shrink-0 rounded-sm bg-transparent text-[4.4cqw] leading-none font-bold uppercase outline-none placeholder:text-neutral-600 hover:bg-white/10 in-data-[print]:placeholder:text-transparent focus:bg-white/10"
        />
      ),
    slot: (i, shape, className) => {
      const s = page.slots[i];
      if (!s) return null;
      return (
        <PhotoSlot
          key={`photo-${i}`}
          slot={s}
          place={{ page: index, slot: i }}
          print={{ page: page.id, inches: printWidth }}
          shape={shape}
          alsoOn={alsoOn(s.photo, number, repeated)}
          photo={photos.get(s.photo)}
          onDrop={(path, from) => actions.onDropPhoto(i, path, from)}
          onRemove={() => actions.onRemovePhoto(i)}
          className={className}
        />
      );
    },
    caption: (i, className) => {
      const s = page.slots[i];
      if (!s) return null;
      return (
        <SlotCaption
          key={`caption-${i}`}
          slot={s}
          text={captionFor(s)}
          onChange={(text) => actions.onCaption(i, text)}
          place={`${page.id}:${i}`}
          className={className}
        />
      );
    },
  };
}

/** The page's photos and captions, laid out as its layout says; a text page's text too, and a generated page's contents. */
export function PageBody(props: BodyProps) {
  return (
    <PageLayout
      page={props.page}
      parts={pageParts(props)}
      layouts={props.layouts}
      sides={props.sides}
      side={props.side}
      printOffsets={props.printOffsets}
      placesIndexFor={props.placesIndexFor}
      textBody={(parts) => <TextBody parts={parts} page={props.page} actions={props.actions} />}
    />
  );
}
