import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PointFields } from "#components/trips/point-fields";

const meta = {
  component: PointFields,
  args: {
    point: { latitude: 37.5539, longitude: 126.9699, label: "Seoul Station" },
    title: "From",
    placeholder: "Where the leg starts",
    onChange: fn(),
  },
} satisfies Meta<typeof PointFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A spot with a label. */
export const Default: Story = {};
