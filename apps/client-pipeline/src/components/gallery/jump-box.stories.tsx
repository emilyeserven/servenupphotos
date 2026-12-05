import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { JumpBox } from "#components/gallery/jump-box";
import { storyGalleryFiles } from "#utils/story-gallery";

const entries = storyGalleryFiles.slice(0, 5).map((file) => ({ ...file, kind: "draft" as const }));

const meta = {
  component: JumpBox,
  args: { entries, current: entries[1]!.path, onJump: fn() },
} satisfies Meta<typeof JumpBox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Jumping to a draft. */
export const Default: Story = {};
