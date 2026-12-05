import type { Meta, StoryObj } from "@storybook/react-vite";
import { LayoutGlyph } from "#components/LayoutGlyph";

const meta = {
  component: LayoutGlyph,
  args: { layout: "pair-left", className: "w-24" },
} satisfies Meta<typeof LayoutGlyph>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A small drawing of the Pair layout. */
export const Pair: Story = {};

/** Of the Full layout. */
export const Full: Story = { args: { layout: "full" } };

/** Of a text page. */
export const Text: Story = { args: { layout: "text" } };
