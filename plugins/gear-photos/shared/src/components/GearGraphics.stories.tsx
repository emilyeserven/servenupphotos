import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearPicture } from "#components/GearGraphics";

const meta = {
  component: GearPicture,
  args: { kind: "camera", name: "Fujifilm X-T5" },
} satisfies Meta<typeof GearPicture>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera with no picture, drawn. */
export const CameraDrawing: Story = {};

/** A zoom lens with no picture, drawn from its name. */
export const LensDrawing: Story = {
  args: { kind: "lens", name: "XF18-135mmF3.5-5.6 R LM OIS WR" },
};

/** A camera with its own picture. */
export const Picture: Story = {
  args: { image: "https://cdn.servenupphotos.net/gear/fujifilm-x-t5.webp" },
};
