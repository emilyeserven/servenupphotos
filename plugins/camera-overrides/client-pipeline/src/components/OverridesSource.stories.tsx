import type { Meta, StoryObj } from "@storybook/react-vite";
import { OverridesSource } from "#components/OverridesSource";

const meta = { component: OverridesSource } satisfies Meta<typeof OverridesSource>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Where the camera overrides are read from. */
export const Default: Story = {};
