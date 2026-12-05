import { EyeIcon, PanelRightCloseIcon, PanelRightOpenIcon, PencilIcon, XIcon } from "lucide-react";
import { UnitSheets } from "#routes/books/$id/-components/UnitSheets";
import type { PageLook } from "#routes/books/$id/-utils/page-actions";
import { unitName } from "#routes/books/$id/-utils/page-types";
import { isEditablePage } from "#routes/books/$id/-utils/photo-book-page-editor";
import { BOOK_UNIT_DRAG_TYPE, dragUnit } from "#routes/books/$id/-utils/unit-drag";
import type { BookUnit } from "@servenup/books-shared/src/utils/photo-book-order";
import { MoveArrows } from "@servenup/client-pipeline/src/components/move-arrows";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { useDropTarget } from "@servenup/client-pipeline/src/hooks/use-drop-target";
import { cn } from "@servenup/client-pipeline/src/utils/utils";

interface UsedPanelProps {
  /** The pages and spreads in the book, in its order. */
  units: BookUnit[];
  /** The IDs of the units the preview shows. */
  shown: string[];
  look: PageLook;
  /** Each page's number in the book, by its ID. */
  numbers: Map<string, number>;
  onShow: (id: string) => void;
  /** Puts the unit with ID id in the book just before the one with ID before, or at its end. */
  onPlace: (id: string, before: string | null) => void;
  onMove: (from: number, to: number) => void;
  onTakeOut: (id: string) => void;
  collapsed: boolean;
  onCollapsed: (collapsed: boolean) => void;
  /** Opens the text page or generated page with ID id in the page editor. */
  onEdit: (id: string) => void;
}

/**
 * Used page spreads: the book's pages and spreads in order, top to bottom, each to drag to
 * another place, move with arrows, take out, or click to show in the preview. Drop a page or
 * spread from the drawer on one to put it before it, or below them to put it at the end. Its list
 * scrolls on its own, so a long book doesn't make the page longer.
 * Collapsed, it's a thin rail.
 */
export function UsedPanel(props: UsedPanelProps) {
  const { units, collapsed, onCollapsed, onPlace } = props;
  const end = useDropTarget(BOOK_UNIT_DRAG_TYPE, (id) => onPlace(id, null));
  if (collapsed) {
    return (
      <aside
        aria-label="Used page spreads"
        className="flex w-10 shrink-0 flex-col items-center gap-2 border-l pt-1"
      >
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Show Used page spreads"
          onClick={() => onCollapsed(false)}
        >
          <PanelRightOpenIcon />
        </Button>
        <span className="text-muted-foreground text-xs [writing-mode:vertical-rl]">
          Used page spreads · {units.length}
        </span>
      </aside>
    );
  }
  return (
    <aside
      aria-label="Used page spreads"
      className="flex max-h-[28rem] w-full shrink-0 flex-col gap-2 lg:sticky lg:top-4 lg:max-h-[calc(100vh-14rem)] lg:w-64"
    >
      <div className="flex items-center justify-between gap-2">
        <SectionTitle as="h2">Used page spreads</SectionTitle>
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="Collapse Used page spreads"
          onClick={() => onCollapsed(true)}
        >
          <PanelRightCloseIcon />
        </Button>
      </div>
      <div className="-mr-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-1 pb-1">
        <ol className="flex flex-col gap-2">
          {units.map((unit, place) => (
            <UsedUnit key={unit.id} unit={unit} place={place} {...props} />
          ))}
        </ol>
        <div
          {...end.handlers}
          className={cn(
            "text-muted-foreground shrink-0 rounded-md border border-dashed p-3 text-center text-xs",
            end.over && "border-primary bg-primary/5",
          )}
        >
          Drop a page or spread here to put it at the end
        </div>
      </div>
    </aside>
  );
}

/** "Pages 3–4", or "Page 5", by the unit's pages' numbers in the book. */
function numbersText(unit: BookUnit, numbers: Map<string, number>): string {
  const ns = unit.pages.flatMap((page) => numbers.get(page.id) ?? []);
  return ns.length > 1 ? `Pages ${ns[0]}–${ns.at(-1)}` : `Page ${ns[0]}`;
}

/**
 * One page or spread in Used page spreads. Clicking its preview, or the eye button that shows on
 * hover, shows it in the book's preview; on a text page or generated page, the pencil beside it
 * opens the page in the page editor too.
 */
function UsedUnit(props: UsedPanelProps & { unit: BookUnit; place: number }) {
  const { unit, place, units, shown, look, numbers, onShow, onPlace, onMove, onTakeOut } = props;
  const drop = useDropTarget(BOOK_UNIT_DRAG_TYPE, (id) => {
    if (id !== unit.id) onPlace(id, unit.id);
  });
  const name = unitName(unit);
  return (
    <li
      {...drop.handlers}
      draggable
      onDragStart={(event) => dragUnit(event, unit.id)}
      className={cn(
        "group/used bg-card relative flex cursor-grab flex-col gap-1 rounded-md border p-1.5",
        shown.includes(unit.id) && "ring-primary ring-2",
        drop.over && "border-t-primary border-t-4",
      )}
    >
      <button
        type="button"
        onClick={() => onShow(unit.id)}
        aria-label={`Show ${name}`}
        className="block"
      >
        <UnitSheets pages={unit.pages} look={look} />
      </button>
      <Button
        size="icon-xs"
        variant="secondary"
        aria-label={`Show ${name} in the preview`}
        title="Show in the preview"
        onClick={() => onShow(unit.id)}
        className="absolute top-2.5 right-2.5 opacity-0 shadow group-hover/used:opacity-100 focus-visible:opacity-100"
      >
        <EyeIcon />
      </Button>
      <EditButton
        unit={unit}
        name={name}
        onEdit={(id) => {
          onShow(unit.id);
          props.onEdit(id);
        }}
      />
      <div className="flex items-center gap-0.5 text-xs">
        <span className="min-w-0 flex-1 truncate" title={name}>
          <span className="text-muted-foreground">{numbersText(unit, numbers)} · </span>
          {name}
        </span>
        <MoveArrows name={name} place={place} last={place === units.length - 1} onMove={onMove} />
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={`Take ${name} out of the book`}
          title="Take out"
          onClick={() => onTakeOut(unit.id)}
        >
          <XIcon />
        </Button>
      </div>
    </li>
  );
}

/** The pencil that shows on hover beside the eye, on a unit with a text page or generated page, opening it in the page editor. */
function EditButton(props: { unit: BookUnit; name: string; onEdit: (id: string) => void }) {
  const page = props.unit.pages.find(isEditablePage);
  if (!page) return null;
  return (
    <Button
      size="icon-xs"
      variant="secondary"
      aria-label={`Edit ${props.name}`}
      title="Edit text"
      onClick={() => props.onEdit(page.id)}
      className="absolute top-2.5 right-10 opacity-0 shadow group-hover/used:opacity-100 focus-visible:opacity-100"
    >
      <PencilIcon />
    </Button>
  );
}
