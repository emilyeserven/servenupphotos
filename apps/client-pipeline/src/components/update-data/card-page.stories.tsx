import type { Meta, StoryObj } from "@storybook/react-vite";
import { CardPage } from "#components/update-data/card-page";

const meta = {
  component: CardPage,
  args: {
    title: "Colors",
    description: "Works out each photo's colors.",
    children: <p className="text-sm">The tool.</p>,
  },
} satisfies Meta<typeof CardPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One Update Data tool's page. */
export const Default: Story = {};
