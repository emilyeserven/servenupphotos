import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReadProblems } from "#components/read-problems";

const meta = {
  component: ReadProblems,
  args: { problems: ["DSCF9999.json isn't JSON."] },
} satisfies Meta<typeof ReadProblems>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Photo files that couldn't be read. */
export const Default: Story = {};
