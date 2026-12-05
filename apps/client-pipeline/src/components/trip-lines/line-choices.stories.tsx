import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LineBadge, LineChoices } from "#components/trip-lines/line-choices";

const meta = {
  component: LineChoices,
  args: {
    lines: [
      { id: 1, name: "JR Nara Line", ref: "D", colour: "#a0522d", kind: "train" },
      { id: 2, name: "Keihan Main Line", ref: "KH", colour: "#004098", kind: "train" },
    ],
    disabled: false,
    onPick: fn(),
  },
} satisfies Meta<typeof LineChoices>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two lines to pick from. */
export const Default: Story = {};

/** A line's badge. */
export const Badge: Story = {
  render: () => <LineBadge line={{ id: 1, name: "JR Nara Line", ref: "D", colour: "#a0522d" }} />,
};
