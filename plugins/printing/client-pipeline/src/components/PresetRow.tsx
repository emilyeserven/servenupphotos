import { Trash2Icon } from "lucide-react";
import type { PrintUnit } from "#utils/print-quality";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import { SELECT_CLASS } from "@servenup/shared/utils/segmented-control";

/** What a print size's row edits, with a change handler for each part. */
interface PresetRowProps {
  /** Its place in the list, from 1, for screen readers. */
  number: number;
  label: string;
  width: number;
  height: number;
  unit: PrintUnit;
  onLabel: (label: string) => void;
  onWidth: (width: number) => void;
  onHeight: (height: number) => void;
  onUnit: (unit: PrintUnit) => void;
  onRemove: () => void;
}

/** One print size on Printing's Settings page: its name, width × height, unit, and a remove button. */
export function PresetRow(props: PresetRowProps) {
  const { number, label, width, height, unit } = props;
  return (
    <li className="flex flex-wrap items-center gap-2">
      <Input
        aria-label={`Name of print size ${number}`}
        className="h-8 w-56"
        placeholder="8 × 10 in"
        value={label}
        onChange={(e) => props.onLabel(e.target.value)}
      />
      <Length label={`Width of print size ${number}`} value={width} onChange={props.onWidth} />
      <span className="text-muted-foreground">×</span>
      <Length label={`Height of print size ${number}`} value={height} onChange={props.onHeight} />
      <select
        aria-label={`Unit of print size ${number}`}
        className={SELECT_CLASS}
        value={unit}
        onChange={(e) => props.onUnit(e.target.value as PrintUnit)}
      >
        <option value="in">in</option>
        <option value="cm">cm</option>
      </select>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={`Remove print size ${number}`}
        onClick={props.onRemove}
      >
        <Trash2Icon />
      </Button>
    </li>
  );
}

/** A side of the paper, in the row's unit; empty while it's 0. */
function Length(props: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <Input
      type="number"
      min={0}
      step="any"
      inputMode="decimal"
      aria-label={props.label}
      className="h-8 w-20"
      value={props.value > 0 ? props.value : ""}
      onChange={(e) => props.onChange(Number(e.target.value) || 0)}
    />
  );
}
