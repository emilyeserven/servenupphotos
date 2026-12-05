import type { Meta, StoryObj } from "@storybook/react-vite";
import { MonthMaps, TripLinesButton, useMonthTripLines } from "#components/timeline-month-map";
import { RouteSketches } from "#components/timeline-route-sketch";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

/** A month's Trip lines button with its maps under it, for the month of the newest photo. */
function MonthTripLines({ open }: { open: boolean }) {
  const month = storyPhotos[0]!.takenAt.toISOString().slice(0, 7);
  const lines = useMonthTripLines(
    storyPhotos.filter((photo) => photo.takenAt.toISOString().startsWith(month)),
    true,
  );
  return (
    <div className="flex flex-col gap-3">
      <TripLinesButton lines={lines} />
      {(open || lines.open) && <MonthMaps lines={lines} />}
    </div>
  );
}

const meta = {
  component: MonthTripLines,
  args: { open: true },
  decorators: [
    (Story) => (
      <RouteSketches>
        <Story />
      </RouteSketches>
    ),
  ],
} satisfies Meta<typeof MonthTripLines>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A month's trip line sketches, open. */
export const Default: Story = {};
