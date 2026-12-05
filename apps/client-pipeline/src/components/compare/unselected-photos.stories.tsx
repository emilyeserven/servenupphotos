import type { Meta, StoryObj } from "@storybook/react-vite";
import { UnselectedPhotos } from "#components/compare/unselected-photos";
import { useCompareGroups } from "#hooks/use-compare-groups";
import { UNSELECTED } from "#utils/photo-fields";

/** Two photos unselected, out of every photo. */
function Unselected() {
  const photos = useCompareGroups().photos;
  const winner = photos[2]?.data.id;
  const unselected = photos.slice(0, 2).map((photo) => ({
    ...photo,
    data: {
      ...photo.data,
      [UNSELECTED]: {
        reason: "Softer focus than the winner.",
        winners: typeof winner === "number" ? [winner] : [],
        group: "Lanterns",
        date: "2026-12-01",
        images: "small",
      },
    },
  }));
  return <UnselectedPhotos unselected={unselected} photos={photos} />;
}

const meta = { component: Unselected } satisfies Meta<typeof Unselected>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos that didn't win their compare groups. */
export const Default: Story = {};
