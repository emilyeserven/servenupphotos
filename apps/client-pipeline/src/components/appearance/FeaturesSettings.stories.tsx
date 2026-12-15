import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FeaturesSettings } from "#components/appearance/FeaturesSettings";

const meta = {
  component: FeaturesSettings,
  args: { mainViews: undefined, onChange: fn() },
} satisfies Meta<typeof FeaturesSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Each plugin's own choice of main features, with nothing picked yet. */
export const Default: Story = {};

/** A picked list, with the button that hands the choice back to the plugins. */
export const Picked: Story = { args: { mainViews: ["/grid", "/albums"] } };
