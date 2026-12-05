import type { Meta, StoryObj } from "@storybook/react-vite";
import { GraphPresetsPage } from "#routes/graph/-components/GraphPresetsPage";

const meta = {
  component: GraphPresetsPage,
  parameters: { route: { path: "/graph" } },
} satisfies Meta<typeof GraphPresetsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Graph Presets page. */
export const Default: Story = {};
