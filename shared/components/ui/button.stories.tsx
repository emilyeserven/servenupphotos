import type { Meta, StoryObj } from "@storybook/react-vite";
import { Heart } from "lucide-react";
import { fn } from "storybook/test";
import { Button } from "#components/ui/button";

const meta = { component: Button, args: { children: "Show photos", onClick: fn() } } satisfies Meta<
  typeof Button
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The main button. */
export const Default: Story = {};

/** An outlined button. */
export const Outline: Story = { args: { variant: "outline" } };

/** A button with no background until hovered. */
export const Ghost: Story = { args: { variant: "ghost" } };

/** A square button with only an icon. */
export const Icon: Story = { args: { size: "icon", "aria-label": "Like", children: <Heart /> } };
