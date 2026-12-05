import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearInfoDescription, GearInfoPicture } from "#components/GearInfoParts";
import type { GearFile } from "#utils/gear-files";

/** A camera's gear file with a picture and a few words. */
const files: GearFile[] = [
  {
    id: "camera-fujifilm-x-t5",
    kind: "camera",
    name: "Fujifilm X-T5",
    image: "https://cdn.servenupphotos.net/gear/fujifilm-x-t5.webp",
    description: "The everyday camera since 2023, light enough for a whole day's walk.",
  },
];

const meta = {
  component: GearInfoPicture,
  args: { kind: "camera", name: "Fujifilm X-T5", files },
} satisfies Meta<typeof GearInfoPicture>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A camera's own picture. */
export const Picture: Story = {};

/** A lens with no gear file, drawn from its name. */
export const Drawing: Story = { args: { kind: "lens", name: "XF16-80mmF4 R OIS WR" } };

/** The few words about the camera. */
export const Description: Story = { render: (args) => <GearInfoDescription {...args} /> };
