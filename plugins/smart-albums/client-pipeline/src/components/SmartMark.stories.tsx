import type { Meta, StoryObj } from "@storybook/react-vite";
import { SmartMark } from "#components/SmartMark";
import { storyAlbum } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: SmartMark,
  args: { album: storyAlbum },
} satisfies Meta<typeof SmartMark>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The mark after an album's name, which an album of chosen photos doesn't have. */
export const Default: Story = {};
