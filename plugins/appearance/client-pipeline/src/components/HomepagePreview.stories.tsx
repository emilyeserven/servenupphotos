import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomepagePreview } from "#components/HomepagePreview";
import { DEFAULT_APPEARANCE } from "@servenup/appearance-shared/src/utils/appearance";

const meta = {
  component: HomepagePreview,
  args: { look: DEFAULT_APPEARANCE },
} satisfies Meta<typeof HomepagePreview>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The usual homepage: everything centered, the tiles under the name. */
export const Default: Story = {};

/** The name on the right, the tiles along the top and the photo's name at the bottom right. */
export const RightWithTopTiles: Story = {
  args: {
    look: {
      ...DEFAULT_APPEARANCE,
      siteName: "Atelier Nord",
      homepage: { align: "right", tiles: "top", photoName: "bottom-right" },
    },
  },
};
