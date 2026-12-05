import type { Meta, StoryObj } from "@storybook/react-vite";
import { CustomLensesPage } from "#components/custom-lenses/page";

const meta = { component: CustomLensesPage } satisfies Meta<typeof CustomLensesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Custom Lenses page. */
export const Default: Story = {};
