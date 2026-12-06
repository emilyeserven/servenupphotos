import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ViaChips, ViaList, ViaNumber } from "#components/trip-lines/ViaList";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The day's via spots. */
function List() {
  return (
    <StoryTripLineDay>
      {({ day, draft, segments }) => (
        <ViaList day={day} draft={draft} segments={segments} onChange={fn()} />
      )}
    </StoryTripLineDay>
  );
}

const meta = { component: List } satisfies Meta<typeof List>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The spots a line passes through. */
export const Default: Story = {};

/** Via spots on a photo. */
export const Chips: Story = {
  render: () => (
    <ViaChips
      vias={[
        { n: 1, label: "Bridge" },
        { n: 2, label: "Gate" },
      ]}
    />
  ),
};

/** A via spot's number. */
export const Number: Story = { render: () => <ViaNumber n={3} /> };
