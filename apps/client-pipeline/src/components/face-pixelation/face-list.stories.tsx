import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FaceList } from "#components/face-pixelation/face-list";

const meta = {
  component: FaceList,
  args: {
    faces: [
      { x: 0.4, y: 0.3, width: 0.1, height: 0.12, blocks: 8 },
      { x: 0.7, y: 0.6, width: 0.12, height: 0.06, blocks: 12, shape: "circle" },
    ],
    selected: 0,
    onSelect: fn(),
    onFacesChange: fn(),
    disabled: false,
  },
} satisfies Meta<typeof FaceList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two areas to pixelate. */
export const Default: Story = {};

/** No areas yet. */
export const Empty: Story = { args: { faces: [], selected: null } };
