import {
  OptionCheckbox,
  OptionGroup,
} from "@servenup/portfolio/src/components/view-options-button";
import type { MapDisplayProps } from "@servenup/portfolio/src/utils/map-layer-extension";

/**
 * The map's **Trip lines** display options: whether the days' trip lines are drawn, and while they
 * are, whether a light runs along them the way they were travelled.
 */
export function TripLinesOptions({ display, onDisplayChange }: MapDisplayProps) {
  return (
    <OptionGroup label="Trip lines">
      <OptionCheckbox
        label="Show trip lines"
        checked={display.tripLines}
        onChange={(tripLines) => onDisplayChange({ tripLines })}
      />
      {display.tripLines && (
        <OptionCheckbox
          label="Direction of travel"
          checked={display.tripFlow}
          onChange={(tripFlow) => onDisplayChange({ tripFlow })}
        />
      )}
    </OptionGroup>
  );
}
