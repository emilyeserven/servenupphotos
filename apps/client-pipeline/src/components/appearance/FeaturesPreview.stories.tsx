import type { Meta, StoryObj } from "@storybook/react-vite";
import { FeaturesPreview } from "#components/appearance/FeaturesPreview";

const meta = {
  component: FeaturesPreview,
  args: { mainViews: undefined },
} satisfies Meta<typeof FeaturesPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each plugin's own choice of main features. */
export const Default: Story = {};

/** Albums picked as a main feature beside the Grid. */
export const Picked: Story = { args: { mainViews: ["/grid", "/albums"] } };
