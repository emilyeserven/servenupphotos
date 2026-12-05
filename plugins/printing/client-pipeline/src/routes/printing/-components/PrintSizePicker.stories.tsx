import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintSizePicker } from "#routes/printing/-components/PrintSizePicker";

const meta = { component: PrintSizePicker } satisfies Meta<typeof PrintSizePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The print size and whether the photo fills it or fits inside. */
export const Default: Story = {};
