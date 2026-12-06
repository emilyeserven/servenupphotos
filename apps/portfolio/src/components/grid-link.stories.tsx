import type { Meta, StoryObj } from "@storybook/react-vite";
import { GridLink } from "#components/grid-link";

const meta = {
  component: GridLink,
  args: { search: { tag: "sunset" }, children: "Sunset · 12 photos", className: "underline" },
} satisfies Meta<typeof GridLink>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A link to the Grid filtered to a tag. */
export const Default: Story = {};
