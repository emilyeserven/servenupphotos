import type { Meta, StoryObj } from "@storybook/react-vite";
import { MetadataGroupsPage } from "#routes/metadata-groups/-components/MetadataGroupsPage";

const meta = {
  component: MetadataGroupsPage,
  parameters: { route: { path: "/metadata-groups" } },
} satisfies Meta<typeof MetadataGroupsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Metadata Groups page, on its Cameras tab. */
export const Default: Story = {};
