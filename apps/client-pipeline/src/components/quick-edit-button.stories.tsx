import type { Meta, StoryObj } from "@storybook/react-vite";
import { QuickEditButton, QuickEditForm } from "#components/quick-edit-button";

const meta = { component: QuickEditButton } satisfies Meta<typeof QuickEditButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Quick Edit button. */
export const Default: Story = {};

/** The form it opens, for a portfolio link. */
export const Form: Story = { render: () => <QuickEditForm /> };
