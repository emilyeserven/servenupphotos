import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LikedPhotos } from "#routes/likes/-components/LikedPhotos";
import { storyPhotos } from "@servenup/shared/utils/story-photos";

const meta = {
  component: LikedPhotos,
  args: { photos: storyPhotos.slice(0, 4), onOpen: fn() },
} satisfies Meta<typeof LikedPhotos>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Four liked photos, each with a comment box. */
export const Default: Story = {};
