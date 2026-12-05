import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintQueue } from "#routes/printing/queue/-components/PrintQueue";

const meta = { component: PrintQueue } satisfies Meta<typeof PrintQueue>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Print Queue page's content, before an album is chosen as the queue. */
export const Default: Story = {};
