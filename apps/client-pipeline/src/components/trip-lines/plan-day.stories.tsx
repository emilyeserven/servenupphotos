import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlanDay } from "#components/trip-lines/plan-day";

const meta = { component: PlanDay } satisfies Meta<typeof PlanDay>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Planning a day before it's photographed. */
export const Default: Story = {};
