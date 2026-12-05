import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoveMissingToUnselected } from "#components/MoveMissingToUnselected";
import { storyPublishedFile } from "@servenup/client-pipeline/src/utils/story-gallery";

const meta = {
  component: MoveMissingToUnselected,
  args: { files: [storyPublishedFile(0), storyPublishedFile(1)] },
} satisfies Meta<typeof MoveMissingToUnselected>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Why two drafts have no images, and the button that moves them to Unselected Photos. */
export const Default: Story = {};
