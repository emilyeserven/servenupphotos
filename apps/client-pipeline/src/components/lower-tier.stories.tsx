import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LowerTierCard, LowerTierMark } from "#components/lower-tier";
import { storyFile } from "#utils/story-data";

const meta = {
  component: LowerTierCard,
  args: { value: false, onChange: fn(), disabled: false },
} satisfies Meta<typeof LowerTierCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The card that makes a photo Lower Tier. */
export const Default: Story = {};

/** A Lower Tier photo. */
export const On: Story = { args: { value: true } };

/** The mark on a Lower Tier photo. */
export const Mark: Story = {
  render: () => <LowerTierMark file={{ path: storyFile().path, data: { lowerTier: true } }} />,
};
