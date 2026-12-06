import { Button } from "@servenup/client-pipeline/src/components/ui/button";

interface SuggestionsProps {
  /** A judged tag's new descriptions, best first; nothing shows for fewer than two. */
  suggestions?: string[];
  /** The description in the box now, to mark the suggestion it matches. */
  text: string;
  disabled: boolean;
  /** Puts the picked suggestion in the box. */
  onPick: (text: string) => void;
}

/**
 * The new descriptions the LLM suggests for a description it judged not good, as buttons that put
 * one in the box to save. The first is in the box from the start.
 */
export function Suggestions({ suggestions = [], text, disabled, onPick }: SuggestionsProps) {
  if (suggestions.length < 2) return null;
  return (
    <div className="flex flex-col gap-1">
      <p className="text-muted-foreground text-xs">Suggestions:</p>
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            type="button"
            size="sm"
            variant={suggestion === text.trim() ? "secondary" : "outline"}
            className="h-auto max-w-full shrink justify-start py-1 text-left whitespace-normal"
            disabled={disabled}
            onClick={() => onPick(suggestion)}
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  );
}
