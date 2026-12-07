import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppearanceEditor } from "#components/AppearanceEditor";
import { DEFAULT_APPEARANCE, PRESETS } from "@servenup/appearance-shared/src/utils/appearance";

const meta = {
  component: AppearanceEditor,
  args: { saved: DEFAULT_APPEARANCE },
} satisfies Meta<typeof AppearanceEditor>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The portfolio's own look, with nothing saved yet. */
export const Default: Story = {};

/** A saved look with its own colors, serif font and slight corners. */
export const Paper: Story = { args: { saved: PRESETS[1]?.appearance ?? DEFAULT_APPEARANCE } };
