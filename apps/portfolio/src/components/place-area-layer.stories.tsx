import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceAreaLayer } from "#components/place-area-layer";
import { StoryMap } from "@servenup/shared/components/story-map";

const meta = {
  component: PlaceAreaLayer,
  args: { id: "city:Kyoto", hovered: false },
  decorators: [
    (Story) => (
      <StoryMap zoom={9}>
        <Story />
      </StoryMap>
    ),
  ],
} satisfies Meta<typeof PlaceAreaLayer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place's area shaded on the map. */
export const Default: Story = {};

/** The area while it's pointed at in the Places menu. */
export const Hovered: Story = { args: { hovered: true } };
