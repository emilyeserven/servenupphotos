import type { Meta, StoryObj } from "@storybook/react-vite";
import { NearDuplicatesNote } from "#components/NearDuplicatesNote";

const meta = {
  component: NearDuplicatesNote,
  args: { plugins: { compare: { id: "lanterns", group: "Lanterns", photos: [281, 284] } } },
} satisfies Meta<typeof NearDuplicatesNote>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A saved photo put in a compare group with two photos it looks like. */
export const Default: Story = {};

/** Nothing, for a photo that looks like no other. */
export const NoneFound: Story = { args: { plugins: {} } };
