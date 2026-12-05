import type { Meta, StoryObj } from "@storybook/react-vite";
import { NearDuplicatesNote } from "#components/NearDuplicatesNote";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: NearDuplicatesNote,
  args: { near: { group: "Lanterns", paths: [storyFile(0).path, storyFile(1).path] } },
} satisfies Meta<typeof NearDuplicatesNote>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two photos found to look alike. */
export const Default: Story = {};
