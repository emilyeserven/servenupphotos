import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trash2 } from "lucide-react";
import { fn } from "storybook/test";
import { Button } from "#components/ui/button";

const meta = { component: Button, args: { children: "Commit", onClick: fn() } } satisfies Meta<
  typeof Button
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The main button. */
export const Default: Story = {};

/** An outlined button. */
export const Outline: Story = { args: { variant: "outline", children: "Cancel" } };

/** A secondary button. */
export const Secondary: Story = { args: { variant: "secondary", children: "Show the prompt" } };

/** A destructive button. */
export const Destructive: Story = { args: { variant: "destructive", children: "Delete photo" } };

/** A small icon button. */
export const IconOnly: Story = {
  args: { variant: "ghost", size: "icon", "aria-label": "Delete", children: <Trash2 /> },
};

/** A disabled button. */
export const Disabled: Story = { args: { disabled: true } };
