import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImportCard } from "#routes/lightroom-albums/import/-components/ImportCard";
import { seedLightroomAlbums } from "#utils/story-lightroom";

const meta = { component: ImportCard, beforeEach: seedLightroomAlbums } satisfies Meta<
  typeof ImportCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The box for the LLM's answer, over albums already imported. */
export const Default: Story = {};
