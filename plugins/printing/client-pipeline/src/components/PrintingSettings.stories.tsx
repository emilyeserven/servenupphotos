import type { Meta, StoryObj } from "@storybook/react-vite";
import { PrintingSettings } from "#components/PrintingSettings";

const meta = { component: PrintingSettings } satisfies Meta<typeof PrintingSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Printing's page in Settings, with the standard print sizes. */
export const Default: Story = {};
