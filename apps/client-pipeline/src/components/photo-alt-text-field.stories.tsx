import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { AltTextLength, PhotoAltTextField } from "#components/photo-alt-text-field";

const meta = {
  component: PhotoAltTextField,
  args: { value: "Red torii gates in a long row up a hill.", disabled: false, onChange: fn() },
} satisfies Meta<typeof PhotoAltTextField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo's alt text. */
export const Default: Story = {};

/** How long the alt text is. */
export const Length: Story = {
  render: () => <AltTextLength value="Red torii gates in a long row up a hill." />,
};
