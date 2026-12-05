import type { Meta, StoryObj } from "@storybook/react-vite";
import { AltTextCard } from "#components/alt-text/alt-text-card";

const meta = { component: AltTextCard } satisfies Meta<typeof AltTextCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Alt Text tool. */
export const Default: Story = {};
