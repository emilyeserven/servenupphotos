import type { Meta, StoryObj } from "@storybook/react-vite";
import { ViewInGridButton } from "#components/view-in-grid-button";

const meta = { component: ViewInGridButton, args: { filters: { city: "Kyoto" } } } satisfies Meta<
  typeof ViewInGridButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens these filters in the Grid. */
export const Default: Story = {};
