import type { Meta, StoryObj } from "@storybook/react-vite";
import { LikeButton } from "#components/LikeButton";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = { component: LikeButton, args: { photo: storyPhoto } } satisfies Meta<
  typeof LikeButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The heart in the photo viewer, filled once the photo is liked. */
export const Default: Story = {};
