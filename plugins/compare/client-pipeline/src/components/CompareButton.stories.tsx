import type { Meta, StoryObj } from "@storybook/react-vite";
import { CompareButton } from "#components/CompareButton";
import { storyFile } from "@servenup/client-pipeline/src/utils/story-data";

const meta = { component: CompareButton, args: { file: storyFile() } } satisfies Meta<
  typeof CompareButton
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that puts a photo in a compare group. */
export const Default: Story = {};

/** As an icon, in a Gallery tile. */
export const Icon: Story = { args: { iconOnly: true } };
