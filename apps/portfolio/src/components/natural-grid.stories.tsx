import type { Meta, StoryObj } from "@storybook/react-vite";
import { NaturalGrid } from "#components/natural-grid";
import { NATURAL_ROW_SIZES } from "#utils/grid-size";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const photos = storyPhotos.slice(0, 24);

const meta = {
  component: NaturalGrid<(typeof photos)[number]>,
  args: {
    photos,
    sizes: NATURAL_ROW_SIZES.medium,
    showInfo: false,
    renderTile: (photo) => (
      <img
        src={photo.image.thumbnail ?? undefined}
        alt={photo.alt}
        className="size-full rounded object-cover"
      />
    ),
  },
} satisfies Meta<typeof NaturalGrid<(typeof photos)[number]>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photos laid out in rows at their own shapes. */
export const Default: Story = {};

/** Rows that keep the photos strictly in order. */
export const Ordered: Story = { args: { ordered: true } };
