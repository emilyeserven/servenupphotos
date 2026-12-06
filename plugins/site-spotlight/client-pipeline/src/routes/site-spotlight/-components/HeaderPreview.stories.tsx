import type { Meta, StoryObj } from "@storybook/react-vite";
import { HeaderPreview } from "#routes/site-spotlight/-components/HeaderPreview";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: HeaderPreview,
  args: {
    photo: {
      src: storyFile().imageUrl ?? "",
      title: "Amsterdam Canal",
      focus: { x: 0.5, y: 0.4 },
      placement: null,
      onMap: false,
    },
  },
} satisfies Meta<typeof HeaderPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** How a photo looks behind a page's header on each screen. */
export const Default: Story = {};
