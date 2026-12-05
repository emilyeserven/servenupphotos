import type { Meta, StoryObj } from "@storybook/react-vite";
import { GenerateJsonButton } from "#components/generate-json";

const original = {
  key: "photos/59124cb186a8-20161216-092741.jpg",
  url: "https://cdn.servenupphotos.net/photos/59124cb186a8-20161216-092741.jpg",
  size: 8_400_000,
  modified: "2026-10-25T05:17:19Z",
};

const meta = { component: GenerateJsonButton, args: { original, copies: [] } } satisfies Meta<
  typeof GenerateJsonButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that makes a photo JSON from an image already in R2. */
export const Default: Story = {};
