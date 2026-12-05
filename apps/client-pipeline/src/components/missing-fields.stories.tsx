import type { Meta, StoryObj } from "@storybook/react-vite";
import { MissingFieldsCard } from "#components/missing-fields";

const meta = { component: MissingFieldsCard, args: { canReadExif: true } } satisfies Meta<
  typeof MissingFieldsCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Filling in the fields photos are missing. */
export const Default: Story = {};

/** When the EXIF can't be read. */
export const NoExif: Story = { args: { canReadExif: false } };
