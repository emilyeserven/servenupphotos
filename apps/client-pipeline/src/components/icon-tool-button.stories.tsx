import type { Meta, StoryObj } from "@storybook/react-vite";
import { Crop, Eraser } from "lucide-react";
import { fn } from "storybook/test";
import { IconToolButton, IconToolGroup } from "#components/icon-tool-button";

const meta = {
  component: IconToolButton,
  args: { label: "Crop", pressed: false, icon: <Crop />, onClick: fn() },
} satisfies Meta<typeof IconToolButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A tool that isn't on. */
export const Default: Story = {};

/** The tool that's on. */
export const Pressed: Story = { args: { pressed: true } };

/** Two tools side by side. */
export const Group: Story = {
  render: () => (
    <IconToolGroup label="Tools">
      <IconToolButton label="Crop" pressed icon={<Crop />} onClick={fn()} />
      <IconToolButton label="Erase" pressed={false} icon={<Eraser />} onClick={fn()} />
    </IconToolGroup>
  ),
};
