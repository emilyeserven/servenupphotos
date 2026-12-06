import type { Meta, StoryObj } from "@storybook/react-vite";
import { LinePreview } from "#components/trip-lines/LinePreview";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The day's line on a small map. */
function Preview() {
  return (
    <StoryTripLineDay>
      {({ photos, line }) => <LinePreview photos={photos} line={line} note="Saved" />}
    </StoryTripLineDay>
  );
}

const meta = { component: Preview } satisfies Meta<typeof Preview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's trip line. */
export const Default: Story = {};
