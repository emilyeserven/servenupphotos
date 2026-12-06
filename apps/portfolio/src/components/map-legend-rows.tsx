import type { ReactNode } from "react";
import { LegendHelp } from "#components/map-legend-help";

/** One row of the map's key: whether it's listed, its sample, what it means, and more help behind a (?). */
export type LegendRow = [shown: boolean, symbol: ReactNode, label: string, help?: ReactNode];

/** Only the rows of what's on the map. */
export function shownRows(rows: LegendRow[]): LegendRow[] {
  return rows.filter(([shown]) => shown);
}

/**
 * One group of the map's key: each row's sample, its label and its (?) help. The Maps plugin's
 * own rows and each plugin's map layer rows (such as Trips' lines) are drawn with it, so they match.
 */
export function MapLegendRows({ rows }: { rows: LegendRow[] }) {
  return (
    <ul className="flex flex-col gap-1 py-1.5">
      {rows.map(([, symbol, label, help]) => (
        <li key={label} className="flex items-center gap-2.5">
          {symbol}
          <span>{label}</span>
          {help && <LegendHelp label={label}>{help}</LegendHelp>}
        </li>
      ))}
    </ul>
  );
}
