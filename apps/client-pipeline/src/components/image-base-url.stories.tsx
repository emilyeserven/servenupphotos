import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageBaseUrlCard } from "#components/image-base-url";

const meta = {
  component: ImageBaseUrlCard,
  args: { publicUrl: "https://cdn.servenupphotos.net" },
} satisfies Meta<typeof ImageBaseUrlCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Changing the address the photo files' image links start with. */
export const Default: Story = {};
