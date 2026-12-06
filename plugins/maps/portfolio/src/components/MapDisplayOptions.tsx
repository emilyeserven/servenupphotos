import {
  PinChoiceFields,
  PinGroupChecks,
} from "@servenup/portfolio/src/components/pin-display-fields";
import {
  OptionChoices,
  ViewOptionsButton,
} from "@servenup/portfolio/src/components/view-options-button";
import {
  DEFAULT_MAP_DISPLAY,
  type GroupPhotos,
  type MapDisplay,
} from "@servenup/portfolio/src/utils/map-display";
import { mapLayers } from "@servenup/portfolio/src/utils/map-plugins";

/** The display options the plugins' map layers keep when the rest are reset. */
function keptOnReset(display: MapDisplay): Partial<MapDisplay> {
  return Object.assign({}, ...mapLayers.map((layer) => layer.keptOnReset?.(display) ?? {}));
}

/** The choices for which photos a group's marker shows, with their labels. */
const GROUP_PHOTOS: [GroupPhotos, string][] = [
  ["added", "Added"],
  ["taken", "Captured"],
];

/**
 * An eye button over the map that opens its display options in a flyout: how readily photos are
 * grouped, how big the pins are, whether groups show their counts, and whether a group's photos
 * are darkened under the count, which of a group's photos it shows, and each plugin's map layer
 * options, such as Trips' whether the days' trip lines are drawn.
 */
export function MapDisplayOptions({
  display,
  onChange,
}: {
  display: MapDisplay;
  onChange: (change: Partial<MapDisplay>) => void;
}) {
  return (
    // Eye only: the map's floating controls have no room for words.
    <ViewOptionsButton
      iconOnly
      // A plugin's tab under Places, such as Trips', keeps its own choices.
      onReset={() => onChange({ ...DEFAULT_MAP_DISPLAY, ...keptOnReset(display) })}
      choices={
        <>
          <PinChoiceFields
            display={display}
            defaultGrouping={DEFAULT_MAP_DISPLAY.grouping}
            onChange={onChange}
          />
          <OptionChoices
            label="Groups show the latest"
            choices={GROUP_PHOTOS}
            value={display.groupPhotos}
            onChange={(groupPhotos) => onChange({ groupPhotos })}
          />
        </>
      }
      checks={
        <>
          <PinGroupChecks display={display} onChange={onChange} />
          {mapLayers.map(
            ({ plugin, Options }) =>
              Options && <Options key={plugin} display={display} onDisplayChange={onChange} />,
          )}
        </>
      }
    />
  );
}
