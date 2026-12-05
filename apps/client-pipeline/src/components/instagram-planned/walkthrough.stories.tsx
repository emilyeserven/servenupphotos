import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlannedWalkthrough } from "#components/instagram-planned/walkthrough";

const meta = {
  component: PlannedWalkthrough,
  parameters: { route: { path: "/instagram-planned" } },
} satisfies Meta<typeof PlannedWalkthrough>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Going through the planned posts one by one. */
export const Default: Story = {};
