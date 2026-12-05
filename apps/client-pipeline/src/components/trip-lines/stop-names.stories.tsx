import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { StopNames } from "#components/trip-lines/stop-names";

const meta = {
  component: StopNames,
  args: {
    visit: {
      name: "Ichiran",
      kind: "restaurant",
      latitude: 35.0036,
      longitude: 135.7686,
      romanization: "Ichiran",
      localScript: "一蘭",
    },
    onChange: fn(),
  },
} satisfies Meta<typeof StopNames>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A stop's names in other scripts. */
export const Default: Story = {};
