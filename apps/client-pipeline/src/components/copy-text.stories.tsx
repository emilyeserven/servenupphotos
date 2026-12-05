import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CopyTextButton, ShowTextButton } from "#components/copy-text";

const meta = {
  component: CopyTextButton,
  args: {
    label: "Copy the tag prompt",
    title: "The tag prompt",
    text: () => "Suggest tags for these photos.",
    showLabel: "Show the prompt",
  },
} satisfies Meta<typeof CopyTextButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Copy button with the button that shows the whole text. */
export const Default: Story = {};

/** Only the button that opens the text in a modal. */
export const ShowButton: Story = {
  render: () => <ShowTextButton label="Show the prompt" onClick={fn()} />,
};
