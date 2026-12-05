import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NewFolderDialog } from "#routes/lightroom-albums/-components/NewFolderDialog";
import { seedLightroomAlbums } from "#utils/story-lightroom";

const meta = {
  component: NewFolderDialog,
  args: { name: "Kyoto", open: true, onOpenChange: fn(), onMove: fn() },
  beforeEach: seedLightroomAlbums,
} satisfies Meta<typeof NewFolderDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Naming a new folder to move an album into. */
export const Default: Story = {};
