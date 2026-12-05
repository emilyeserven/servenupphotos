import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageSheet } from "#components/PageSheet";

const meta = {
  component: PageSheet,
  args: { aspect: 13 / 11, children: <p className="text-sm">A page of the book.</p> },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageSheet>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A black sheet in the shape of a 13 × 11 in page. */
export const Default: Story = {};
