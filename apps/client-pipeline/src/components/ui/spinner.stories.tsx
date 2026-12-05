import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "#components/ui/spinner";

const meta = { component: Spinner } satisfies Meta<typeof Spinner>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The spinner shown while something loads. */
export const Default: Story = {};

/** A bigger spinner. */
export const Large: Story = { args: { className: "size-8" } };
