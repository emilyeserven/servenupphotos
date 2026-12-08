import type { Meta, StoryObj } from "@storybook/react-vite";
import { BackdropCaption } from "#components/backdrop-caption";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: BackdropCaption,
  args: { photo: storyPhoto, seen: true },
  parameters: { backgrounds: { value: "dark" } },
  decorators: [
    (Story) => (
      <div className="relative h-60 bg-slate-700 p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BackdropCaption>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The frosted caption over a photo, once it's shown. */
export const Default: Story = {};

/** The caption at the bottom right, as picked for the homepage. */
export const BottomRight: Story = { args: { place: "bottom-right" } };

/** The caption before its photo has shown, faded out. */
export const NotSeen: Story = { args: { seen: false } };
