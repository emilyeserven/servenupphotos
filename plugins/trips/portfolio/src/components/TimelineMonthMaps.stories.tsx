import type { Meta, StoryObj } from "@storybook/react-vite";
import { MonthMaps, TripLinesButton } from "#components/TimelineMonthMaps";
import { RouteSketches } from "#components/TimelineRouteSketch";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

/** A month's Trip lines button with its maps under it, for the month of the newest photo. */
function MonthTripLines({ open }: { open: boolean }) {
  const month = storyPhotos[0]!.takenAt.toISOString().slice(0, 7);
  const monthPhotos = storyPhotos.filter((photo) => photo.takenAt.toISOString().startsWith(month));
  const props = { monthPhotos, open, onToggle: () => {}, id: "month-maps" };
  return (
    <div className="flex flex-col gap-3">
      <TripLinesButton {...props} />
      {open && <MonthMaps {...props} />}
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
