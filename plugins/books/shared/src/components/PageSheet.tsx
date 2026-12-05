import type { ReactNode } from "react";
import { cn } from "@servenup/shared/utils/utils";

/** Marks the sheet a page is drawn on, which a photo place measures itself against. */
export const PAGE_SHEET_ATTRIBUTE = "data-page-sheet";

/**
 * The look of a printed page: black, Helvetica (Noto Sans Arabic for Arabic letters, Noto Sans JP
 * and KR for Japanese, Chinese and Korean ones), white text, in the book's shape.
 */
const PAGE_CLASS =
  "bg-black p-[2.5%] font-[Book_Arabic,Helvetica_Neue,Helvetica,Noto_Sans_JP,Noto_Sans_KR,Arial,sans-serif] text-white";

/** The black sheet of paper a page is drawn on, in the book's shape. */
export function PageSheet({ aspect, children }: { aspect: number; children: ReactNode }) {
  return (
    <div
      {...{ [PAGE_SHEET_ATTRIBUTE]: "" }}
      style={{ containerType: "inline-size", aspectRatio: aspect }}
      className={cn(
        "relative w-full overflow-hidden rounded-sm border border-neutral-800 shadow-sm in-data-[print]:rounded-none in-data-[print]:border-0 in-data-[print]:shadow-none",
        PAGE_CLASS,
      )}
    >
      <div className="flex size-full flex-col">{children}</div>
    </div>
  );
}
