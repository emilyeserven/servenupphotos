import type { Meta, StoryObj } from "@storybook/react-vite";
import { DescribeStylePage } from "#components/describe-style/describe-style-page";

const meta = {
  component: DescribeStylePage,
  parameters: { route: { path: "/prompts/describe-style" } },
} satisfies Meta<typeof DescribeStylePage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Describe Style page. */
export const Default: Story = {};
