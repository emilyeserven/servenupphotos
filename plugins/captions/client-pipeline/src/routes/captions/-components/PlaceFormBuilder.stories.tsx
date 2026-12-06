import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlaceFormBuilder } from "#routes/captions/-components/PlaceFormBuilder";
import { StoryCombinedData } from "@servenup/client-pipeline/src/utils/story-combined";

/** The place forms of a template, once the combined lists are read. */
function Builder() {
  return (
    <StoryCombinedData>
      {(data) => (
        <PlaceFormBuilder
          forms={[
            { has: ["place1", "place2"], text: "{place1} by {place2}, {city}" },
            { text: "{place1}, {city}" },
          ]}
          replacements={[{ from: "Station", to: "Stn." }]}
          data={data}
          onChange={fn()}
        />
      )}
    </StoryCombinedData>
  );
}

const meta = { component: Builder } satisfies Meta<typeof Builder>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two place forms and a replacement. */
export const Default: Story = {};
