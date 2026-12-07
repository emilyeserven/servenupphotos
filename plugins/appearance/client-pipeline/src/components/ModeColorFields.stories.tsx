import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ModeColorFields } from "#components/ModeColorFields";
import { DEFAULT_APPEARANCE } from "@servenup/appearance-shared/src/utils/appearance";

const meta = {
  component: ModeColorFields,
  args: { mode: "light", colors: DEFAULT_APPEARANCE.light, onChange: fn() },
} satisfies Meta<typeof ModeColorFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The default look's light colors. */
export const Default: Story = {};

/** Text too close to the background, with the warning under the colors. */
export const HardToRead: Story = {
  args: { colors: { background: "#f6f1e7", text: "#c9bfae", accent: "#8a4b2a" } },
};
