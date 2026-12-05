import type { Meta, StoryObj } from "@storybook/react-vite";
import { Images } from "lucide-react";
import { ViewPlaceholder, ViewPlaceholderCard } from "#components/view-placeholder";

const meta = { component: ViewPlaceholder, args: { to: "/grid" } } satisfies Meta<
  typeof ViewPlaceholder
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The placeholder for a view that's not ready. */
export const Default: Story = {};

/** The card on its own. */
export const Card: Story = {
  render: () => (
    <ViewPlaceholderCard view={{ label: "Albums", description: "Coming soon.", icon: Images }} />
  ),
};
