import type { Meta, StoryObj } from "@storybook/react-vite";
import { SpotlightPreview } from "#routes/site-spotlight/-components/SpotlightPreview";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: SpotlightPreview,
  args: {
    photo: {
      src: storyPhoto.image.src,
      title: storyPhoto.title,
      focus: { x: 0.5, y: 0.4 },
      placement: null,
      onMap: false,
    },
  },
} satisfies Meta<typeof SpotlightPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A spotlight photo on a phone, a laptop and a wide screen. */
export const Default: Story = {};
