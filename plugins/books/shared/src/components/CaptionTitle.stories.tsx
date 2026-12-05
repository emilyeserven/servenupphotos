import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaptionRest, CaptionTitle, PrintedCaption } from "#components/CaptionTitle";

const meta = {
  component: CaptionTitle,
  args: { title: "Kyoto in the rain", rest: "Gion, Kyoto, Japan\nFujifilm X-T5" },
  decorators: [
    (Story) => (
      <div className="bg-black p-4 text-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CaptionTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A caption's title in bold. */
export const Title: Story = {};

/** The lines under the title, small. */
export const Rest: Story = { render: (args) => <CaptionRest rest={args.rest} titled /> };

/** A whole caption as it's printed. */
export const Printed: Story = {
  render: () => <PrintedCaption text={"Kyoto in the rain\nGion, Kyoto, Japan"} />,
};
