import type { Meta, StoryObj } from "@storybook/react-vite";
import { Grid3x3 } from "lucide-react";
import { ViewPlaceholderCard } from "#components/view-placeholder";

const meta = {
  component: ViewPlaceholderCard,
  args: {
    view: {
      label: "Grid",
      description: "Every photo as a gallery grid, or as a sortable table of their details.",
      icon: Grid3x3,
    },
  },
} satisfies Meta<typeof ViewPlaceholderCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The placeholder for a view with no photos to show yet. */
export const Default: Story = {};
