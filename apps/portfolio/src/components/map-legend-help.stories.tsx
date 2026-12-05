import type { Meta, StoryObj } from "@storybook/react-vite";
import { LegendHelp } from "#components/map-legend-help";

const meta = {
  component: LegendHelp,
  args: { label: "About groups", children: "Photos close together are grouped into one marker." },
} satisfies Meta<typeof LegendHelp>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A legend row's (?) help. */
export const Default: Story = {};
