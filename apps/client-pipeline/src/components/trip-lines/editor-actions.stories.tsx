import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LineSwitch, SaveBar } from "#components/trip-lines/editor-actions";

const meta = {
  component: LineSwitch,
  args: { view: { kind: "auto" }, onMode: fn(), autoBusy: false },
} satisfies Meta<typeof LineSwitch>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing no line, an automatic one or one drawn by hand. */
export const Default: Story = {};

/** The bar with Save and Remove. */
export const Save: Story = {
  render: () => (
    <SaveBar
      view={{ kind: "auto" }}
      dirty
      autoError={null}
      autoBusy={false}
      save={{ isPending: false, error: null }}
      remove={{ isPending: false, error: null }}
      onSave={fn()}
    />
  ),
};
