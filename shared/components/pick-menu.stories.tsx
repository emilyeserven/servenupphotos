import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArrowDownUp } from "lucide-react";
import { fn } from "storybook/test";
import { PickMenu } from "#components/pick-menu";

const meta = {
  component: PickMenu<string>,
  args: {
    label: "Sort",
    Icon: ArrowDownUp,
    options: [
      ["newest", "Newest"],
      ["oldest", "Oldest"],
      ["name", "Name"],
    ],
    value: "newest",
    onChange: fn(),
  },
} satisfies Meta<typeof PickMenu<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A sort menu with the first choice picked. */
export const Default: Story = {};
