import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { EndChip, SpotChoice, StripEnd } from "#components/trip-lines/StripEnds";
import { storyStripEnds } from "#utils/StoryTripLineDay";

const hotel = { latitude: 35.0036, longitude: 135.7786, label: "Hotel" };

const meta = {
  component: EndChip,
  args: {
    which: "start",
    ends: { ...storyStripEnds, start: hotel },
    stops: [],
    choices: [],
    onInsert: fn(),
  },
} satisfies Meta<typeof EndChip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Where the day starts. */
export const Default: Story = {};

/** Choosing a spot. */
export const Spot: Story = {
  render: () => <SpotChoice spot={hotel} onSpot={fn()} onPick={fn()} />,
};

/** The end of the strip. */
export const End: Story = {
  render: () => (
    <StripEnd
      stops={[]}
      gap="walk"
      onGap={fn()}
      ends={storyStripEnds}
      choices={[]}
      onInsert={fn()}
    />
  ),
};
