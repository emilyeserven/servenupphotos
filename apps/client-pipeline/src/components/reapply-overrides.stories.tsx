import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReapplyOverridesCard } from "#components/reapply-overrides";

const meta = { component: ReapplyOverridesCard } satisfies Meta<typeof ReapplyOverridesCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The card that applies the camera overrides again. */
export const Default: Story = {};
