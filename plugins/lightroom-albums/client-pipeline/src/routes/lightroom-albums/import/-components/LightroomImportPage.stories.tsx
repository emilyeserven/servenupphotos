import type { Meta, StoryObj } from "@storybook/react-vite";
import { LightroomImportPage } from "#routes/lightroom-albums/import/-components/LightroomImportPage";

const meta = {
  component: LightroomImportPage,
  parameters: { route: { path: "/lightroom-albums/import" } },
} satisfies Meta<typeof LightroomImportPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Import page: the prompt for an LLM, and the box for its answer. */
export const Default: Story = {};
