import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { WheelClusterPin } from "#components/wheel-cluster-pin";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: WheelClusterPin,
  args: {
    image: storyPhoto.image,
    count: 12,
    at: { x: 0.5, y: 0.5 },
    size: 56,
    showCount: true,
    dimmed: true,
    onZoomIn: fn(),
  },
  decorators: [
    (Story) => (
      <div className="relative h-40 w-40">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WheelClusterPin>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A group of twelve photos, darkened under its count. */
export const Default: Story = {};

/** A group without its count. */
export const NoCount: Story = { args: { showCount: false, dimmed: false } };
