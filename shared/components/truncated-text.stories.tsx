import type { Meta, StoryObj } from "@storybook/react-vite";
import { TruncatedText } from "#components/truncated-text";

const meta = {
  component: TruncatedText,
  args: {
    text: "A long title for a photo of the torii gates at Fushimi Inari Taisha in the early morning",
    className: "w-64",
  },
} satisfies Meta<typeof TruncatedText>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Text cut short to fit its box, with the whole text on hover. */
export const Default: Story = {};
