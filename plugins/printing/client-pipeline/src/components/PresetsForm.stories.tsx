import type { Meta, StoryObj } from "@storybook/react-vite";
import { PresetsForm } from "#components/PresetsForm";

const meta = {
  component: PresetsForm,
  args: {
    saved: [
      { label: "Postcard", width: 4, height: 6, unit: "in" },
      { label: "A4", width: 21, height: 29.7, unit: "cm" },
    ],
  },
} satisfies Meta<typeof PresetsForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two print sizes of your own. */
export const Default: Story = {};

/** None saved yet, so the standard sizes. */
export const Standard: Story = { args: { saved: null } };
