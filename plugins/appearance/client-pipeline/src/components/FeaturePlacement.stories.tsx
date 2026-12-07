import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FeaturePlacement } from "#components/FeaturePlacement";
import { SITE_VIEWS } from "@servenup/appearance-shared/src/utils/site-views";

const meta = {
  component: FeaturePlacement,
  args: { views: SITE_VIEWS, mainViews: undefined, onChange: fn() },
} satisfies Meta<typeof FeaturePlacement>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each plugin's own choice: Map, Timeline, Color and Grid as the main features. */
export const Default: Story = {};

/** No main features, so the homepage shows the secondary ones. */
export const NoneMain: Story = { args: { mainViews: [] } };
