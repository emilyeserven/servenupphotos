import type { Meta, StoryObj } from "@storybook/react-vite";
import { MinPpiField } from "#routes/printing/queue/-components/MinPpiField";

const meta = { component: MinPpiField } satisfies Meta<typeof MinPpiField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The least pixels per inch a queued photo needs. */
export const Default: Story = {};
