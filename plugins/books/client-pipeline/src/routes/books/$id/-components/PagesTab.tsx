import { useMemo, useRef, useState } from "react";
import { AddPageButton } from "#routes/books/$id/-components/AddPageButton";
import { AlternatesControl } from "#routes/books/$id/-components/AlternatesControl";
import { BookOrderControls } from "#routes/books/$id/-components/BookOrderControls";
import { BookPage } from "#routes/books/$id/-components/BookPage";
import { BookPhotoDrawer } from "#routes/books/$id/-components/BookPhotoDrawer";
import { FilterSelect } from "#routes/books/$id/-components/FilterSelect";
import { HidePlaces } from "#routes/books/$id/-components/HidePlaces";
import { MoveToControl } from "#routes/books/$id/-components/MoveToControl";
import { PageControls, UnitControls } from "#routes/books/$id/-components/PageControls";
import { PagesGrid } from "#routes/books/$id/-components/PagesGrid";
import { PagesViewToggle } from "#routes/books/$id/-components/PagesViewToggle";
import { ShowHiddenToggle } from "#routes/books/$id/-components/ShowHiddenToggle";
import { TagButton, TagChips } from "#routes/books/$id/-components/TagButton";
import { usePickerLayouts } from "#routes/books/$id/-hooks/use-picker-layouts";
import { type PageLook, pageActions } from "#routes/books/$id/-utils/page-actions";
import { unitName } from "#routes/books/$id/-utils/page-types";
import { isHidden, markAlternates } from "#routes/books/$id/-utils/photo-book-alternates";
import {
  type PhotoBook,
  firstEmptySlot,
  photosOnPages,
  pagesWithPhoto,
  nextId,
  isOtherPage,
  placePhoto,
  type PageLayout,
  renamePage,
  setLayout,
} from "@servenup/books-shared/src/utils/photo-book";
import {
  type BookUnit,
  addPage,
  bookOrder,
  bookUnits,
  movePhotoUnit,
  movePhotoUnitTo,
  photoUnitPositions,
  pageNumbers,
  bookTags,
  setUnitTags,
  unitTags,
  placePhotoUnit,
  sortByBookOrder,
  removePage,
  repeatedPhotos,
  setLinkNext,
} from "@servenup/books-shared/src/utils/photo-book-order";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import type { SocialPhoto } from "@servenup/client-pipeline/src/queries/publish";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { ScrollButton } from "@servenup/shared/components/back-to-top-button";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/** What the photo drawer says it is for, beside the pages. */
const DRAWER_HELP =
  "The album's photos, in its order; ones already on a page are faded. Drag one onto a page, or click it to fill the first empty place. Drop a photo from a page here to take it off.";

interface PagesTabProps {
  book: PhotoBook;
  update: (book: PhotoBook) => void;
  look: PageLook;
  data: CombinedData;
  /** Every photo file but the Undecided ones. */
  photos: SocialPhoto[];
  /** Closes the photo drawer; left out while it's closed. */
  drawer: (() => void) | undefined;
}

/**
 * A book's Photo Pages tab: every photo page made for it, ones that could be used, in any layout
 * and with any of the album's photos, each named, linked pages shown side by side as spreads, and
 * the drawer of the album's photos beside them.
 */
export function PagesTab({ book, update, look, data, photos, drawer }: PagesTabProps) {
  const fade = useFadeTag(book);
  const jump = useJumpToPhoto(book);
  const pickerLayouts = usePickerLayouts(book);
  const pick = (photo: SocialPhoto) => {
    const place = firstEmptySlot(book);
    if (place) update(placePhoto(book, place, photo.path));
  };
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <ScrollButton to="top" className="right-4 bottom-16" />
        <ScrollButton to="bottom" className="right-4 bottom-4" />
        <PagesView book={book} update={update} look={look} />
        <div>
          <AddPageButton
            layouts={pickerLayouts()}
            onAdd={(layout) => update(addPage(book, layout))}
          />
        </div>
      </div>
      {drawer && (
        <BookPhotoDrawer
          book={book}
          update={update}
          data={data}
          photos={photos}
          help={DRAWER_HELP}
          dimmed={photosOnPages(book, fade.tag)}
          onJump={jump}
          fadeBy={<FadeByTag {...fade} />}
          onPick={pick}
          onClose={drawer}
        />
      )}
    </div>
  );
}

type UnitsProps = Pick<PagesTabProps, "book" | "update" | "look">;

/** The element ID of a photo page or spread in the editing view, to scroll to it. */
function unitElementId(id: string): string {
  return `photo-unit-${id}`;
}

/**
 * The photo pages, as the editing view (each page large, with its controls) or as the grid of small
 * previews to drag into a new order; clicking one in the grid opens it in the editing view.
 */
function PagesView(props: UnitsProps) {
  const { book, update, look } = props;
  const [grid, setGrid] = useState(false);
  const [showHidden, setShowHidden] = useState(false);
  const [showInBook, setShowInBook] = useState(true);
  const open = (id: string) => {
    setGrid(false);
    requestAnimationFrame(() => document.getElementById(unitElementId(id))?.scrollIntoView());
  };
  const units = bookUnits(book).filter((unit) => !unit.pages.some(isOtherPage));
  const inBook = new Set(bookOrder(book));
  const shows = (unit: BookUnit) =>
    (showHidden || !isHidden(unit)) && (showInBook || !inBook.has(unit.id));
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <PagesViewToggle grid={grid} onGrid={setGrid} />
        <ShowHiddenToggle
          hidden={units.filter(isHidden).length}
          on={showHidden}
          onChange={setShowHidden}
        />
        <BookOrderControls
          inBook={units.filter((unit) => inBook.has(unit.id)).length}
          sorted={sortByBookOrder(book) === book}
          onSort={() => update(sortByBookOrder(book))}
          showInBook={showInBook}
          onShowInBook={setShowInBook}
        />
        <TopAddPage book={book} update={update} />
      </div>
      {grid ? (
        <PagesGrid
          units={units.filter(shows)}
          inBook={inBook}
          look={look}
          onPlace={(id, before) => update(placePhotoUnit(book, id, before))}
          onOpen={open}
          onSetAlternates={(ids) => update(markAlternates(book, ids))}
          positions={photoUnitPositions(book)}
          onMoveTo={(id, to) => update(movePhotoUnitTo(book, id, to))}
        />
      ) : (
        <PhotoUnits {...props} shows={shows} />
      )}
    </>
  );
}

/**
 * **Add page** at the right end of the row above the pages, the same as the one under them; the new
 * page is scrolled into view once it's drawn (in **Edit pages**).
 */
function TopAddPage({ book, update }: Pick<UnitsProps, "book" | "update">) {
  const pickerLayouts = usePickerLayouts(book);
  const add = (layout: PageLayout) => {
    const next = addPage(book, layout);
    update(next);
    const id = next.pages.at(-1)?.id;
    if (!id) return;
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        document.getElementById(unitElementId(id))?.scrollIntoView({ behavior: "smooth" }),
      ),
    );
  };
  return (
    <div className="ml-auto">
      <AddPageButton layouts={pickerLayouts()} onAdd={add} keepScroll />
    </div>
  );
}

/** The photo pages, each page or spread with its controls, a spread across the whole row. */
function PhotoUnits(props: UnitsProps & { shows: (unit: BookUnit) => boolean }) {
  const { book, update, look, shows } = props;
  const units = useMemo(
    () => bookUnits(book).filter((unit) => !unit.pages.some(isOtherPage)),
    [book],
  );
  if (units.length === 0) {
    return (
      <EmptyNote>
        No photo pages yet. Add pages in any layout and fill them with the album&apos;s photos, then
        put the ones to use in the book on the Book tab.
      </EmptyNote>
    );
  }
  return (
    <div className="grid gap-x-4 gap-y-8 2xl:grid-cols-2">
      {units.map((unit, place) =>
        shows(unit) ? (
          <PhotoUnit
            key={unit.id}
            unit={unit}
            place={place}
            next={units[place + 1]}
            book={book}
            update={update}
            look={look}
          />
        ) : null,
      )}
    </div>
  );
}

interface PhotoUnitProps extends UnitsProps {
  unit: BookUnit;
  /** Its place among the photo pages, 0 first. */
  place: number;
  /** The page or spread after it, if there's one. */
  next: BookUnit | undefined;
}

/** One photo page, or a spread's two side by side, with the unit's controls over them. */
function PhotoUnit({ unit, place, next, book, update, look }: PhotoUnitProps) {
  const numbers = pageNumbers(book);
  const repeated = repeatedPhotos(book);
  const pickerLayouts = usePickerLayouts(book);
  const spread = unit.pages.length > 1;
  return (
    <div
      id={unitElementId(unit.id)}
      className={cn("flex scroll-mt-4 flex-col gap-2", spread && "2xl:col-span-2")}
    >
      <UnitControls
        name={unitName(unit)}
        spread={spread}
        inBook={bookOrder(book).includes(unit.id)}
        canLink={next?.pages.length === 1}
        place={place}
        last={next === undefined}
        onLink={(link) => update(setLinkNext(book, unit.id, link))}
        onMove={(from, to) => update(movePhotoUnit(book, from, to > from ? 1 : -1))}
        extras={
          <>
            <HidePlaces book={book} pages={unit.pages} look={look} update={update} />
            <UnitTagsControl unit={unit} book={book} update={update} />
            <AlternatesControl unit={unit} book={book} update={update} />
            <MoveToControl
              name={unitName(unit)}
              position={place + 1}
              total={photoUnitPositions(book).size}
              onMoveTo={(to) => update(movePhotoUnitTo(book, unit.id, to))}
            />
          </>
        }
      />
      <div className={cn("grid gap-x-4", spread && "grid-cols-2 gap-x-0.5")}>
        {unit.pages.map((page) => {
          const index = book.pages.indexOf(page);
          const actions = pageActions(book, index, update);
          return (
            <BookPage
              key={page.id}
              page={page}
              index={index}
              number={numbers.get(page.id) ?? null}
              repeated={repeated}
              {...look}
              actions={actions}
              controls={
                <PageControls
                  page={page}
                  layouts={pickerLayouts(page.layout)}
                  onName={(name) => update(renamePage(book, index, name))}
                  onLayout={(layout) => update(setLayout(book, index, layout))}
                  onTitle={actions.onTitle}
                  onRemove={() => update(removePage(book, index))}
                />
              }
            />
          );
        })}
      </div>
    </div>
  );
}

/** The tag whose pages' photos the Photos panel fades, or null for every page's; back to null when the tag goes. */
function useFadeTag(book: PhotoBook) {
  const tags = bookTags(book);
  const [picked, setPicked] = useState<string | null>(null);
  const tag = picked !== null && tags.includes(picked) ? picked : null;
  return { tags, tag, onChange: setPicked };
}

/** Picks, from a dropdown, which pages' photos are faded in the Photos panel: every page's, or one tag's. */
function FadeByTag(props: ReturnType<typeof useFadeTag>) {
  const { tags, tag, onChange } = props;
  if (tags.length === 0) return null;
  return (
    <label className="flex items-center gap-2 text-sm">
      Fade photos on
      <FilterSelect
        label="Fade photos on pages tagged"
        all="All pages"
        options={tags.map((t) => ({ value: t, label: t }))}
        value={tag}
        onChange={onChange}
      />
    </label>
  );
}

/** A page or spread's tags as chips, and **Add tag**, which offers the book's other tags. */
function UnitTagsControl({ unit, book, update }: Pick<PhotoUnitProps, "unit" | "book" | "update">) {
  const own = unitTags(unit);
  return (
    <span className="flex items-center gap-1">
      <TagChips
        tags={own}
        onRemove={(tag) =>
          update(
            setUnitTags(
              book,
              unit.id,
              own.filter((t) => t !== tag),
            ),
          )
        }
      />
      <TagButton
        name={unitName(unit)}
        tags={own}
        all={bookTags(book)}
        onChange={(tags) => update(setUnitTags(book, unit.id, tags))}
        labeled
      />
    </span>
  );
}

/** The page with ID id as drawn on Photo Pages, not a small preview of it; null when it isn't drawn. */
function drawnPage(id: string): HTMLElement | null {
  const pages = document.querySelectorAll<HTMLElement>(`[data-page-id="${CSS.escape(id)}"]`);
  return [...pages].find((page) => !page.closest("[data-preview]")) ?? null;
}

/**
 * Goes to the next page drawn on Photo Pages with a photo, scrolling to it and flashing its
 * outline, and on the next call for the same photo to the one after, back to the first at the end.
 */
function useJumpToPhoto(book: PhotoBook) {
  const last = useRef(new Map<string, string>());
  return (photo: SocialPhoto) => {
    const ids = pagesWithPhoto(book, photo.path).filter((id) => drawnPage(id));
    const id = nextId(ids, last.current.get(photo.path));
    const page = id === undefined ? null : drawnPage(id);
    if (!id || !page) return;
    last.current.set(photo.path, id);
    page.scrollIntoView({ behavior: "smooth", block: "center" });
    page.animate([{ outline: "3px solid rgb(245 158 11)" }, { outline: "3px solid transparent" }], {
      duration: 1500,
    });
  };
}
