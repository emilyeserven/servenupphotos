import type { Meta, StoryObj } from "@storybook/react-vite";
import { GearPicturesPage } from "#routes/gear-photos/-components/GearPicturesPage";

const meta = {
  component: GearPicturesPage,
  parameters: { route: { path: "/gear-photos" } },
} satisfies Meta<typeof GearPicturesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Gear Pictures page. */
export const Default: Story = {};
