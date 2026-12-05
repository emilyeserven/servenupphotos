import type { Meta, StoryObj } from "@storybook/react-vite";
import { DraftBadge, DraftMark } from "#components/draft-mark";

const meta = {
  component: DraftMark,
  args: {
    data: { title: null },
    path: "apps/portfolio/src/data/photos/DSCF4800.json",
    children: "DSCF4800.jpg",
  },
} satisfies Meta<typeof DraftMark>;

export default meta;

type Story = StoryObj<typeof meta>;

/** An untitled photo, marked as a draft. */
export const Draft: Story = {};

/** A titled photo, with no mark. */
export const Titled: Story = { args: { data: { title: "Torii gates" } } };

/** The badge on a draft's image. */
export const Badge: Story = {
  render: () => (
    <DraftBadge data={{ title: null }} className="relative inline-block size-24 bg-muted" />
  ),
};
