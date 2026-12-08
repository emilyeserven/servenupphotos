import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FontPicker } from "#components/appearance/FontPicker";
import { DEFAULT_APPEARANCE } from "@servenup/shared/utils/appearance";

const meta = {
  component: FontPicker,
  args: { part: "body", look: DEFAULT_APPEARANCE, onChange: fn() },
} satisfies Meta<typeof FontPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The body's picker on Default: Inter. */
export const Default: Story = {};

/** The headers' picker with a built-in font picked, and the list to pick another from. */
export const BuiltIn: Story = {
  args: { part: "heading", look: { ...DEFAULT_APPEARANCE, headingFont: "serif" } },
};

/** The headers' picker with a Google Font named. */
export const GoogleFont: Story = {
  args: {
    part: "heading",
    look: { ...DEFAULT_APPEARANCE, googleFonts: { heading: "Playfair Display" } },
  },
};
