import type { Meta, StoryObj } from "@storybook/react-vite";
import { Camera } from "lucide-react";
import { fn } from "storybook/test";
import { SectionTab } from "#components/picker-section-tab";

const meta = {
  component: SectionTab,
  args: { label: "Camera", text: "Any", chosen: false, onClick: fn(), Icon: Camera },
} satisfies Meta<typeof SectionTab>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A section that isn't open. */
export const Default: Story = {};

/** The open section, with a filter set. */
export const ChosenAndSet: Story = { args: { chosen: true, set: true, text: "X-T5" } };
