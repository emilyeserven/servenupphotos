import type { Meta, StoryObj } from "@storybook/react-vite";
import { BioEditorPage } from "#routes/bio/-components/BioEditorPage";

const meta = { component: BioEditorPage, parameters: { route: { path: "/bio" } } } satisfies Meta<
  typeof BioEditorPage
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Bio page. */
export const Default: Story = {};
