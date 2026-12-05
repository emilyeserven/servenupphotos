import { MinusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import Markdown from "react-markdown";
import type { PageActions } from "#routes/books/$id/-utils/page-types";
import {
  MARKDOWN_PLUGINS,
  TEXT_CLASSES,
  TextLayout,
} from "@servenup/books-shared/src/components/TextLayout";
import type { PageParts } from "@servenup/books-shared/src/utils/page-parts";
import { type BookPage, TEXT_PAGE_PHOTOS } from "@servenup/books-shared/src/utils/photo-book";
import {
  TEXT_PAGE_COLUMNS,
  type TextPlace,
  textColumns,
  textPlace,
} from "@servenup/books-shared/src/utils/photo-book-text";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

/**
 * A text page's text: its Markdown drawn in its columns, the text reflowing from one column to the
 * next; clicked, a box to write it in, until it loses focus.
 */
function PageText(props: { text: string; columns: number; onText: (text: string) => void }) {
  const { text, columns, onText } = props;
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <textarea
        aria-label="Page text, in Markdown"
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- it opens where the text was just clicked
        autoFocus
        value={text}
        placeholder="Text, in Markdown"
        onChange={(event) => onText(event.target.value)}
        onBlur={() => setEditing(false)}
        className="min-h-0 flex-1 resize-none rounded-sm bg-white/10 p-[1%] font-mono text-[1.6cqw] leading-snug outline-none"
      />
    );
  }
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Edit the page's text"
      onClick={() => setEditing(true)}
      onKeyDown={(event) => {
        if (event.key === "Enter") setEditing(true);
      }}
      style={{ columnCount: columns, columnGap: "4%" }}
      className={cn(
        "min-h-0 flex-1 cursor-text overflow-hidden rounded-sm hover:bg-white/5 in-data-[preview]:hover:bg-transparent",
        TEXT_CLASSES,
      )}
    >
      {text.trim() ? (
        <Markdown remarkPlugins={MARKDOWN_PLUGINS}>{text}</Markdown>
      ) : (
        <span className="text-neutral-600 in-data-[print]:invisible">
          Text, in Markdown: **bold**, *italic*, # headings, - lists
        </span>
      )}
    </div>
  );
}

/** A small − n + stepper on the page, for editing only. */
function Stepper(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  const { label, value, min, max, onChange } = props;
  const button = "rounded-sm p-[0.3em] hover:bg-white/15 disabled:opacity-30";
  return (
    <span className="flex items-center gap-[0.4em]">
      {label}
      <button
        type="button"
        aria-label={`Fewer ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <MinusIcon className="size-[1.2em]" />
      </button>
      <span className="w-[1em] text-center tabular-nums">{value}</span>
      <button
        type="button"
        aria-label={`More ${label.toLowerCase()}`}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <PlusIcon className="size-[1.2em]" />
      </button>
    </span>
  );
}

/** The choices of where a text page's text goes, in the order its buttons show. */
const TEXT_PLACES: { place: TextPlace; label: string }[] = [
  { place: "above", label: "Above" },
  { place: "left", label: "Left" },
  { place: "right", label: "Right" },
];

/** Buttons on the page, for editing only, putting its text above its photos or beside them. */
function TextPlacePicker(props: { value: TextPlace; onChange: (place: TextPlace) => void }) {
  const { value, onChange } = props;
  return (
    <span className="flex items-center gap-[0.4em]" role="group" aria-label="Text place">
      Text
      {TEXT_PLACES.map(({ place, label }) => (
        <button
          key={place}
          type="button"
          aria-pressed={value === place}
          aria-label={place === "above" ? "Text above the photos" : `Text ${place} of the photos`}
          onClick={() => onChange(place)}
          className={cn(
            "rounded-sm px-[0.4em] py-[0.2em] hover:bg-white/15",
            value === place && "bg-white/20 text-white",
          )}
        >
          {label}
        </button>
      ))}
    </span>
  );
}

/** A text page's controls under it, for editing only: where its text goes, its columns and its photos. */
function TextControls(props: { page: BookPage; actions: PageActions }) {
  const { page, actions } = props;
  return (
    <div className="flex shrink-0 flex-wrap justify-end gap-[3%] text-[1.4cqw] text-neutral-400 in-data-[preview]:hidden">
      {page.slots.length > 0 && (
        <TextPlacePicker value={textPlace(page)} onChange={actions.onTextPlace} />
      )}
      <Stepper
        label="Columns"
        value={textColumns(page)}
        min={1}
        max={TEXT_PAGE_COLUMNS}
        onChange={actions.onColumns}
      />
      <Stepper
        label="Photos"
        value={page.slots.length}
        min={0}
        max={TEXT_PAGE_PHOTOS}
        onChange={actions.onPhotoPlaces}
      />
    </div>
  );
}

/**
 * A text page: its title, its Markdown text in 1 to 3 columns, and up to 4 photos in a row under
 * it or beside it on the left or right, with controls for where the text goes, its columns and the
 * photos that only show while editing.
 */
export function TextBody(props: { parts: PageParts; page: BookPage; actions: PageActions }) {
  const { parts, page, actions } = props;
  const text = (
    <PageText text={page.text ?? ""} columns={textColumns(page)} onText={actions.onText} />
  );
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-[3%]">
      <TextLayout parts={parts} page={page} text={text} />
      <TextControls page={page} actions={actions} />
    </div>
  );
}
