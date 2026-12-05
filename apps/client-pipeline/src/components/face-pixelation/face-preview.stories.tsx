import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FacePreview } from "#components/face-pixelation/face-preview";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: FacePreview,
  args: {
    src: storyPhoto.image.src,
    faces: [{ x: 0.4, y: 0.3, width: 0.1, height: 0.12, blocks: 8 }],
    selected: 0,
    onSelect: fn(),
    onFacesChange: fn(),
    onLoad: fn(),
    showBoxes: true,
    locked: false,
  },
} satisfies Meta<typeof FacePreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photo with its areas drawn on it. */
export const Default: Story = {};
