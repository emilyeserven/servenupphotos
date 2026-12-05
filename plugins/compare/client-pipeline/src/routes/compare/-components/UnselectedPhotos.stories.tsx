import type { Meta, StoryObj } from "@storybook/react-vite";
import { useGroups } from "#hooks/use-groups";
import { UnselectedPhotos } from "#routes/compare/-components/UnselectedPhotos";
import { UNSELECTED } from "#utils/groups";

/** Two photos unselected, out of every photo. */
function Unselected() {
  const photos = useGroups().photos;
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
