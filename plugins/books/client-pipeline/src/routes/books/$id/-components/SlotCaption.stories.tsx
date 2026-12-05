import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SlotCaption } from "#routes/books/$id/-components/SlotCaption";

const meta = {
  component: SlotCaption,
  args: {
    slot: { photo: "apps/portfolio/src/data/photos/dscf9608.json", caption: null },
    text: "Kyoto in the rain\nGion, Kyoto, Japan",
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-80 bg-black p-4 text-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SlotCaption>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's caption, filled in from the template, to type over. */
export const Default: Story = {};
