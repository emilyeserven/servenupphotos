import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoSetsPage } from "#routes/photo-sets/-components/PhotoSetsPage";

const meta = {
  component: PhotoSetsPage,
  parameters: { route: { path: "/photo-sets" } },
} satisfies Meta<typeof PhotoSetsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Photo Sets page. */
export const Default: Story = {};
