import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AddChange, ChangeStop } from "#components/trips/leg-change";

const meta = {
  component: ChangeStop,
  args: {
    change: { latitude: 35.1709, longitude: 136.8815, label: "Nagoya" },
    onChange: fn(),
    onRemove: fn(),
  },
} satisfies Meta<typeof ChangeStop>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A change of trains on the way. */
export const Default: Story = {};

/** The button that adds a change. */
export const Add: Story = {
  render: () => <AddChange mode="train" near={[136.8815, 35.1709]} onAdd={fn()} />,
};
