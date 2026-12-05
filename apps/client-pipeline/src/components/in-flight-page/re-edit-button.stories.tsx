import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReEditButton } from "#components/in-flight-page/re-edit-button";
import { storyFile } from "#utils/story-data";

const meta = { component: ReEditButton, args: { file: storyFile() } } satisfies Meta<
  typeof ReEditButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that marks a photo to edit again. */
export const Default: Story = {};

/** As an icon, in a Gallery tile. */
export const Icon: Story = { args: { iconOnly: true } };
