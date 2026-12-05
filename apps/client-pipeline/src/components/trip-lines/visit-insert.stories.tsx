import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { VisitInsert } from "#components/trip-lines/visit-insert";

const meta = {
  component: VisitInsert,
  args: {
    choices: [
      { name: "Ichiran", kind: "restaurant", latitude: 35.0036, longitude: 135.7686 },
      { name: "% Arabica", kind: "cafe", latitude: 35.0012, longitude: 135.7788 },
    ],
    onInsert: fn(),
    heading: "Add a stop",
  },
} satisfies Meta<typeof VisitInsert>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that adds a stop between photos. */
export const Default: Story = {};
