import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sparkles } from "lucide-react";
import { fn } from "storybook/test";
import { FloatingFlyout } from "#components/floating-flyout";

const meta = {
  component: FloatingFlyout,
  args: {
    icon: <Sparkles />,
    label: "Suggest",
    title: "Suggest tags",
    variant: "default",
    onRun: fn(),
    children: <p className="text-sm">The options for suggesting.</p>,
  },
} satisfies Meta<typeof FloatingFlyout>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A floating button with a flyout of options. */
export const Default: Story = {};

/** The outlined button. */
export const Outline: Story = { args: { variant: "outline" } };
