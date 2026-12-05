import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback } from "react";
import { BookLightbox } from "#routes/books/$id/-components/BookLightbox";
import { BookColumn, ViewSheets } from "#routes/books/$id/-components/ViewSheets";
import { type ViewerView, viewLabel, viewSides } from "#routes/books/$id/-utils/book-viewer-views";
import type { PublishedLook } from "#routes/books/$id/-utils/published-book-look";
import { useArrowKeys } from "@servenup/portfolio/src/utils/use-arrow-keys";
import { Button } from "@servenup/shared/components/ui/button";
import { Slider } from "@servenup/shared/components/ui/slider";

interface BookViewerProps {
  look: PublishedLook;
  /** The book's views, from its front cover to its back cover. */
  views: ViewerView[];
  /** True on a phone, where views are one page at a time (see singlePageViews). */
  single: boolean;
  /** The view shown, 0 for the front cover. */
  at: number;
  /** The ID of the photo open larger in the photo viewer, from the address; undefined while none is. */
  photo: number | undefined;
  /** Turns to the view at, opening the photo with the ID photo over it, or with none open when left out. */
  onGo: (at: number, photo?: number) => void;
}

/** The page numbers under the pages: a left page's at its left edge, a right page's at its right. */
function PageNumbers({ view }: { view: ViewerView }) {
  const { left, right } = viewSides(view);
  return (
    <div className="flex justify-between text-sm text-muted-foreground tabular-nums" aria-hidden>
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
}

/** ‹ and › either side of a bar that shows how far through the book the view is, dragged to turn to any view. */
function BookScrubber(props: {
  at: number;
  count: number;
  label: string;
  onAt: (at: number) => void;
}) {
  const { at, count, label, onAt } = props;
  return (
    <div className="flex items-center gap-3">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Previous pages"
        disabled={at === 0}
        onClick={() => onAt(at - 1)}
      >
        <ChevronLeft />
      </Button>
      <Slider
        aria-label="Turn to"
        min={0}
        max={Math.max(count - 1, 0)}
        step={1}
        value={[at]}
        onValueChange={([to]) => {
          if (to !== undefined && to !== at) onAt(to);
        }}
      />
      <Button
        variant="ghost"
        size="icon"
        aria-label="Next pages"
        disabled={at === count - 1}
        onClick={() => onAt(at + 1)}
      >
        <ChevronRight />
      </Button>
      <span className="sr-only" aria-live="polite">
        {label}
      </span>
    </div>
  );
}

/**
 * A photo book leafed through as it's printed: the front cover, then two facing pages at a time
 * (one at a time on a phone), then the back cover, with each page's number under it, and under them a bar to drag through the
 * book with ‹ and › (or the arrow keys) either side of it to turn the pages. Clicking a photo
 * on the pages opens it larger in the photo viewer (BookLightbox).
 */
export function BookViewer({ look, views, single, at, photo, onGo }: BookViewerProps) {
  const view = views[at] ?? views[0]!;
  const onAt = useCallback((to: number) => onGo(to), [onGo]);
  const step = useCallback(
    (by: number) => {
      const to = at + by;
      // While a photo is open, the arrow keys step through the photos instead.
      if (photo === undefined && to >= 0 && to < views.length) onAt(to);
    },
    [at, views.length, onAt, photo],
  );
  useArrowKeys(step);
  return (
    <div data-print="" data-preview="" className="flex flex-col items-center">
      <BookColumn look={look} single={single}>
        <BookLightbox look={look} views={views} open={photo} at={at} onGo={onGo}>
          <ViewSheets look={look} view={view} single={single} />
        </BookLightbox>
        <PageNumbers view={view} />
        <BookScrubber at={at} count={views.length} label={viewLabel(view)} onAt={onAt} />
      </BookColumn>
    </div>
  );
}
