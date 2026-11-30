import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback } from "react";
import { ViewSheets } from "@/components/book-viewer/view-sheets";
import { Button } from "@/components/ui/button";
import { useArrowKeys } from "@/lib/use-arrow-keys";
import { type ViewerView, viewLabel } from "@portfolio/lib/book-viewer-views";
import type { PublishedLook } from "@portfolio/lib/published-book-look";

interface BookViewerProps {
  look: PublishedLook;
  /** The book's views, from its front cover to its whole cover. */
  views: ViewerView[];
  /** The view shown, 0 for the front cover. */
  at: number;
  onAt: (at: number) => void;
}

/**
 * A photo book leafed through as it's printed: the front cover, then two facing pages at a time,
 * then the whole cover, back, spine and front, with ‹ and › (or the arrow keys) to turn the pages
 * and where it is under them.
 */
export function BookViewer({ look, views, at, onAt }: BookViewerProps) {
  const view = views[at] ?? views[0]!;
  const step = useCallback(
    (by: number) => {
      const to = at + by;
      if (to >= 0 && to < views.length) onAt(to);
    },
    [at, views.length, onAt],
  );
  useArrowKeys(step);
  return (
    <div data-print="" data-preview="" className="flex flex-col items-center gap-4">
      <ViewSheets look={look} view={view} />
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous pages"
          disabled={at === 0}
          onClick={() => step(-1)}
        >
          <ChevronLeft />
        </Button>
        <p className="min-w-48 text-center text-sm text-muted-foreground" aria-live="polite">
          {viewLabel(view)} · {at + 1} of {views.length}
        </p>
        <Button
          variant="outline"
          size="icon"
          aria-label="Next pages"
          disabled={at === views.length - 1}
          onClick={() => step(1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
