import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FaceBoxOverlay } from "#components/face-pixelation/face-box-overlay";

const meta = {
  component: FaceBoxOverlay,
  args: {
    index: 0,
    face: { x: 0.4, y: 0.3, width: 0.15, height: 0.2, blocks: 8 },
    photo: { width: 600, height: 400 },
    selected: true,
    locked: false,
    onSelect: fn(),
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="bg-muted relative h-[400px] w-[600px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FaceBoxOverlay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A chosen area, with its handles. */
export const Default: Story = {};

/** An area not chosen. */
export const Unselected: Story = { args: { selected: false } };
