import type { Meta, StoryObj } from "@storybook/react-vite";
import { LookPreview } from "#components/LookPreview";
import { DEFAULT_APPEARANCE, PRESETS } from "@servenup/appearance-shared/src/utils/appearance";

const meta = {
  component: LookPreview,
  args: { look: DEFAULT_APPEARANCE, mode: "light" },
} satisfies Meta<typeof LookPreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The portfolio's own look, in light. */
export const Default: Story = {};

/** The Paper preset's dark side: warm colors, a serif font and slight corners. */
export const PaperDark: Story = {
  args: { look: PRESETS[1]?.appearance ?? DEFAULT_APPEARANCE, mode: "dark" },
};
