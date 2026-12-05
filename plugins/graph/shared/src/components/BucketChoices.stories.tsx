import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { BucketChoices } from "#components/BucketChoices";
import { storyGraphPhotos } from "#utils/story-graph";

const meta = {
  component: BucketChoices,
  args: {
    buckets: { stat: "focalLength", size: 1, width: 0 },
    list: storyGraphPhotos,
    onPick: fn(),
  },
} satisfies Meta<typeof BucketChoices>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The ways to put focal lengths together into buckets. */
export const Default: Story = {};
