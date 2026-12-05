import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConfirmDialog } from "#components/confirm-dialog";

const meta = { component: ConfirmDialog } satisfies Meta<typeof ConfirmDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The app's one confirm dialog, closed until something asks. */
export const Default: Story = {};
