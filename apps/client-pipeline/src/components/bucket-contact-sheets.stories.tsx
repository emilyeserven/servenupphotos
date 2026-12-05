import type { Meta, StoryObj } from "@storybook/react-vite";
import { ContactSheetsCard } from "#components/bucket-contact-sheets";

const meta = { component: ContactSheetsCard } satisfies Meta<typeof ContactSheetsCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The contact sheets kept in R2, with a button to delete them. */
export const Default: Story = {};
