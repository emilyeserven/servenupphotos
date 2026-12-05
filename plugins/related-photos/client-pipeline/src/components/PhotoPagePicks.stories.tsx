import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoPagePicks } from "#components/PhotoPagePicks";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: PhotoPagePicks,
  args: { saved: storyFile().data as Record<string, unknown> },
} satisfies Meta<typeof PhotoPagePicks>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Photo page's related photos picks. */
export const Default: Story = {};
