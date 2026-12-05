import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlannedCaption } from "#components/instagram-planned/planned-caption";

const meta = {
  component: PlannedCaption,
  args: {
    caption: "Lanterns at dusk in Gion.\n\n#kyoto #night",
    template: {
      id: "instagram",
      name: "Instagram",
      platform: "instagram",
      template: "{title} in {city}.",
    },
    written: true,
  },
} satisfies Meta<typeof PlannedCaption>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A caption written for the post. */
export const Default: Story = {};

/** A caption made from the template. */
export const FromTemplate: Story = { args: { written: false } };
