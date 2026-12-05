import type { Meta, StoryObj } from "@storybook/react-vite";
import { JumpToCover } from "#components/jump-to-cover";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = { component: JumpToCover, args: { photo: storyPhoto } } satisfies Meta<
  typeof JumpToCover
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that jumps to the cover photo. */
export const Default: Story = {};

/** No cover photo, which draws nothing. */
export const NoCover: Story = { args: { photo: undefined } };
