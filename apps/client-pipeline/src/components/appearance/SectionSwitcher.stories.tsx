import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SectionSwitcher } from "#components/appearance/SectionSwitcher";

const meta = {
  component: SectionSwitcher,
  args: {
    options: [
      { value: "look", label: "Look" },
      { value: "homepage", label: "Homepage" },
      { value: "features", label: "Features" },
    ],
    value: "look",
    onChange: fn(),
  },
} satisfies Meta<typeof SectionSwitcher>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The switcher closed, showing the open section's title. */
export const Default: Story = {};
