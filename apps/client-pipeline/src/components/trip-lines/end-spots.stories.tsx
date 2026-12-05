import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PickHint, SpotLabel } from "#components/trip-lines/end-spots";

const meta = { component: PickHint, args: { picking: "start", onCancel: fn() } } satisfies Meta<
  typeof PickHint
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The hint while picking where the day starts. */
export const Default: Story = {};

/** A spot's label. */
export const Label: Story = {
  render: () => (
    <SpotLabel spot={{ latitude: 35.0036, longitude: 135.7786, label: "Hotel" }} onChange={fn()} />
  ),
};
