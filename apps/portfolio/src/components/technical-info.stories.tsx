import type { Meta, StoryObj } from "@storybook/react-vite";
import { TechnicalInfo } from "#components/technical-info";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = { component: TechnicalInfo, args: { photo: storyPhoto } } satisfies Meta<
  typeof TechnicalInfo
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's camera, lens and settings. */
export const Default: Story = {};
