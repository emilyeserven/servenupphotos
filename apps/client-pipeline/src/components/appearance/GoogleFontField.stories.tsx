import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GoogleFontField } from "#components/appearance/GoogleFontField";

const meta = {
  component: GoogleFontField,
  args: {
    label: "Google Font for text",
    help: "A font from Google Fonts for all of the portfolio's text.",
    value: undefined,
    onChange: fn(),
  },
} satisfies Meta<typeof GoogleFontField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** No Google Font picked. */
export const Default: Story = {};

/** A picked font, loaded for the previews. */
export const Picked: Story = { args: { value: "Playfair Display" } };

/** A name Google Fonts doesn't have, with the note saying so once its stylesheet fails. */
export const Unknown: Story = { args: { value: "Not A Real Font Xyz" } };
