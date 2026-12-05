import type { Meta, StoryObj } from "@storybook/react-vite";
import { FenceAreas } from "#components/trip-lines/fence-areas";
import { StoryMap } from "@servenup/shared/components/story-map";

/** A fenced area drawn on the map. */
function Fences({ dark }: { dark: boolean }) {
  return (
    <StoryMap center={[135.7786, 35.0036]} zoom={15}>
      <FenceAreas
        dark={dark}
        fences={[
          {
            name: "Maruyama Park",
            photos: [],
            shape: [
              [
                [
                  [135.778, 35.002],
                  [135.783, 35.002],
                  [135.783, 35.005],
                  [135.778, 35.005],
                  [135.778, 35.002],
                ],
              ],
            ],
          },
        ]}
      />
    </StoryMap>
  );
}

const meta = { component: Fences, args: { dark: false } } satisfies Meta<typeof Fences>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A fenced area. */
export const Default: Story = {};
