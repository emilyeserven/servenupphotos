import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PortraitUpload } from "#routes/bio/-components/PortraitUpload";

const meta = { component: PortraitUpload, args: { onUploaded: fn() } } satisfies Meta<
  typeof PortraitUpload
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that uploads self-portraits. */
export const Default: Story = {};
