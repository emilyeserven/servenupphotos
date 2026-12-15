import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { HomepageSettings } from "#components/appearance/HomepageSettings";
import { DEFAULT_APPEARANCE } from "@servenup/shared/utils/appearance";

const meta = {
  component: HomepageSettings,
  args: { look: DEFAULT_APPEARANCE, onChange: fn() },
} satisfies Meta<typeof HomepageSettings>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The usual homepage: the portfolio's own name, everything centered. */
export const Default: Story = {};

/** A named site lined up on the left, with its tiles along the bottom and no photo name. */
export const LeftWithBottomTiles: Story = {
  args: {
    look: {
      ...DEFAULT_APPEARANCE,
      siteName: "Atelier Nord",
      homepage: { align: "left", tiles: "bottom", photoName: "off" },
    },
  },
};
