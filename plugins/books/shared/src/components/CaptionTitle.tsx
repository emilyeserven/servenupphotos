import { titleAndRest } from "#utils/photo-book-caption-titles";
import { CaptionRuns } from "@servenup/shared/components/caption-runs";
import { cn } from "@servenup/shared/utils/utils";

/** The caption's first line, the photo's title, in bold; "Caption" while it's empty; none when it has no title. */
export function CaptionTitle({ title, rest }: { title: string; rest: string }) {
  if (!title && rest) return null;
  return (
    <span className="block text-[3cqw] leading-tight font-bold">
      {title ? <CaptionRuns text={title} /> : "Caption"}
    </span>
  );
}

/** The caption's lines under its title, or all of them when it has none, small; none when there are none. */
export function CaptionRest({ rest, titled }: { rest: string; titled: boolean }) {
  if (!rest) return null;
  return (
    <span
      className={cn(
        "block text-[1.9cqw] leading-snug whitespace-pre-line",
        titled && "mt-[0.3cqw]",
      )}
    >
      <CaptionRuns text={rest} />
    </span>
  );
}

/**
 * A photo's caption as the book prints it: its first line, the photo's title, in bold, and the
 * lines under it small (see titleAndRest); an empty caption keeps its room, with nothing in it.
 */
export function PrintedCaption({ text, className }: { text: string; className?: string }) {
  const { title, rest } = titleAndRest(text);
  return (
    <div className={cn("relative flex min-h-0 flex-col", className)}>
      {text.trim() && (
        <span className="shrink-0">
          <CaptionTitle title={title} rest={rest} />
          <CaptionRest rest={rest} titled={title !== ""} />
        </span>
      )}
    </div>
  );
}
