import type { ReactNode } from "react";

interface BookCheckFieldProps {
  /** The setting's name, over it, such as **Page titles**. */
  legend: string;
  /** What the checkbox says, such as **Show page titles**. */
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** What the setting does, small under it. */
  children: ReactNode;
}

/** A book setting on its Info tab that's one checkbox, with its name over it and a note under it. */
export function BookCheckField({
  legend,
  label,
  checked,
  onChange,
  children,
}: BookCheckFieldProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">{legend}</legend>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="accent-primary size-4"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        {label}
      </label>
      <p className="text-muted-foreground text-xs">{children}</p>
    </fieldset>
  );
}
