import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CombineBar } from "#components/trips/CombineBar";
import { StoryTripData } from "#utils/StoryTripData";

/** Combining the first two Trips. */
function Combine() {
  return (
    <StoryTripData>
      {({ all }) => <CombineBar picked={all.slice(0, 2)} all={all} onCancel={fn()} />}
    </StoryTripData>
  );
}

const meta = { component: Combine } satisfies Meta<typeof Combine>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two Trips picked to combine. */
export const Default: Story = {};
