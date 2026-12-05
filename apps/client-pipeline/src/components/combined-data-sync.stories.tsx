import type { Meta, StoryObj } from "@storybook/react-vite";
import { CombinedDataSync } from "#components/combined-data-sync";

const meta = { component: CombinedDataSync } satisfies Meta<typeof CombinedDataSync>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Keeps the combined lists in step with the pull request; it draws nothing. */
export const Default: Story = {};
