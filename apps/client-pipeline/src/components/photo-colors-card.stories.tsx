import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoColorsCard } from "#components/photo-colors-card";

const meta = { component: PhotoColorsCard, args: { canRead: true } } satisfies Meta<
  typeof PhotoColorsCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Working out each photo's colors. */
export const Default: Story = {};
