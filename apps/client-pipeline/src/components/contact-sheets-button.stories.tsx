import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ContactSheetsButton } from "#components/contact-sheets-button";

const meta = {
  component: ContactSheetsButton,
  args: { state: { photos: 24, pending: false, error: null, make: fn() } },
} satisfies Meta<typeof ContactSheetsButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that makes contact sheets of 24 photos. */
export const Default: Story = {};

/** While the sheets are made. */
export const Pending: Story = {
  args: { state: { photos: 24, pending: true, error: null, make: fn() } },
};
