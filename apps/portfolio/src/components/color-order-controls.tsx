import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { ColorOrder, ColorSort } from "@servenup/shared/utils/color-sort";
import { CONTROL_FRAME, controlButtonClass } from "@servenup/shared/utils/segmented-control";

/** Each sort's name in "Then by …". */
const SORT_LABELS: Record<ColorSort, string> = { color: "Color", vivid: "Vividness" };

/** What ascending and descending mean for each sort. */
export const ORDER_TITLES: Record<ColorSort, Record<ColorOrder, string>> = {
  color: {
    asc: "Red around the color wheel to rose, secondary black to white; or the most of the picked color first",
    desc: "White to black, secondary rose around the color wheel to red; or the least of the picked color first",
  },
  vivid: { asc: "Least vivid first", desc: "Most vivid first" },
};

const ORDERS = [
  { order: "asc", label: "Ascending", Icon: ArrowUp },
  { order: "desc", label: "Descending", Icon: ArrowDown },
] as const;

/**
 * The other of the Grid's color and vividness sorts as an optional secondary sort within the groups
 * the first makes, with its own way. Kept in the URL as `?secondary=` and `?secondaryOrder=desc`,
 * each left out at its default, so a link keeps them. The main sort's way is the arrow on **Sort**.
 */
export function ColorOrderControls({
  sort,
  secondary,
  secondaryOrder,
}: {
  sort: ColorSort;
  /** The secondary sort, always the one sort isn't; undefined for none. */
  secondary: ColorSort | undefined;
  secondaryOrder: ColorOrder;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <ThenToggle other={sort === "color" ? "vivid" : "color"} on={secondary !== undefined} />
      {secondary && <OrderToggle sort={secondary} order={secondaryOrder} />}
    </div>
  );
}

/** Whether a secondary sort by other is on, kept in the URL as `?secondary=`. */
function ThenToggle({ other, on }: { other: ColorSort; on: boolean }) {
  return (
    <Link
      to="."
      search={(prev) => ({
        ...prev,
        secondary: on ? undefined : other,
        secondaryOrder: undefined,
        photo: undefined,
      })}
      replace
      aria-pressed={on}
      title={`Within each group, also sort by ${SORT_LABELS[other].toLowerCase()}`}
      className={`${CONTROL_FRAME} ${controlButtonClass(on)}`}
    >
      Then by {SORT_LABELS[other].toLowerCase()}
    </Link>
  );
}

/** Ascending or descending for the secondary sort, each titled with what it means. */
function OrderToggle({ sort, order }: { sort: ColorSort; order: ColorOrder }) {
  return (
    <div role="group" aria-label={`${SORT_LABELS[sort]} order`} className={CONTROL_FRAME}>
      {ORDERS.map(({ order: option, label, Icon }) => (
        <Link
          key={option}
          to="."
          search={(prev) => ({
            ...prev,
            secondaryOrder: option === "desc" ? option : undefined,
            photo: undefined,
          })}
          replace
          aria-pressed={order === option}
          title={ORDER_TITLES[sort][option]}
          className={controlButtonClass(order === option)}
        >
          <Icon aria-hidden />
          {label}
        </Link>
      ))}
    </div>
  );
}
