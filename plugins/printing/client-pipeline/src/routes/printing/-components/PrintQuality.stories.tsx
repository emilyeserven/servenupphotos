import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintQuality } from "#routes/printing/-components/PrintQuality";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PrintQuality,
  args: { chosen: undefined },
  parameters: { route: { path: "/printing/" } },
} satisfies Meta<typeof PrintQuality>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The print size and every photo to check, none chosen yet. */
export const Default: Story = {};

/** A photo chosen and checked. */
export const Chosen: Story = { args: { chosen: storyFile().photoName } };
