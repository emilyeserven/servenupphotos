import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppearancePage } from "#components/AppearancePage";
import { DEFAULT_APPEARANCE } from "@servenup/appearance-shared/src/utils/appearance";

const meta = {
  component: AppearancePage,
  args: { saved: DEFAULT_APPEARANCE },
} satisfies Meta<typeof AppearancePage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The page with nothing saved yet: the portfolio's own look and each plugin's own features. */
export const Default: Story = {};

/** The page with Albums picked as a main feature beside the Grid. */
export const PickedFeatures: Story = {
  args: { saved: { ...DEFAULT_APPEARANCE, mainViews: ["/grid", "/albums"] } },
};
