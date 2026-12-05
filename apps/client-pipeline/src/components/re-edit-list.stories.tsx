import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReEditList } from "#components/re-edit-list";

const meta = { component: ReEditList } satisfies Meta<typeof ReEditList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos marked to edit again. */
export const Default: Story = {};
