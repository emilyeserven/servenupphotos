import type { Meta, StoryObj } from "@storybook/react-vite";
import { OriginalSection } from "#components/OriginalSection";
import { storyOriginalPhoto } from "#utils/story-original";

const meta = {
  component: OriginalSection,
  args: { saved: storyOriginalPhoto, unsaved: false, disabled: false },
} satisfies Meta<typeof OriginalSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo with its unedited original: the comparison, its faces and replacing it. */
export const Default: Story = {};

/** A photo saved without an ID, which can't have an original yet. */
export const NoId: Story = { args: { saved: { ...storyOriginalPhoto, id: undefined } } };
