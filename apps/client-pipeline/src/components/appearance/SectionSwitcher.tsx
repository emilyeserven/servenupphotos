import { ChevronDownIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "#components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "#components/ui/popover";
import { ChoiceRow } from "@servenup/shared/components/choice-row";

/**
 * The dropdown that switches between the sections of Portfolio Appearance: a button showing the
 * open section's title as the heading, which opens a menu of every section with the open one
 * checked.
 */
export function SectionSwitcher<T extends string>({
  options,
  value,
  onChange,
}: {
  /** The sections, in order, each by its ID and title. */
  options: { value: T; label: string }[];
  /** The open section's ID. */
  value: T;
  /** Called with a section's ID when it's picked. */
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((option) => option.value === value)?.label ?? "";
  const pick = (next: T) => {
    onChange(next);
    setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          aria-label={`Section: ${current}`}
          className="w-full justify-between text-base font-semibold"
        >
          {current}
          <ChevronDownIcon aria-hidden className="text-muted-foreground size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-(--radix-popover-trigger-width) flex-col p-1">
        {options.map((option) => (
          <ChoiceRow
            key={option.value}
            label={option.label}
            on={option.value === value}
            onClick={() => pick(option.value)}
          />
        ))}
      </PopoverContent>
    </Popover>
  );
}
