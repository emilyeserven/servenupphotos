import type { Meta, StoryObj } from "@storybook/react-vite";
import { InFlightCard } from "#components/in-flight-page/in-flight-card";

const meta = {
  component: InFlightCard,
  parameters: { route: { path: "/in-flight" } },
} satisfies Meta<typeof InFlightCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos in flight. */
export const Default: Story = {};
