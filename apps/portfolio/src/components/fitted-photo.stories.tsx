import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { FittedPhoto } from "#components/fitted-photo";
import { storyPhoto } from "@servenup/shared/utils/story-photos";

const meta = {
  component: FittedPhoto,
  args: { photo: storyPhoto, onOpen: fn() },
  decorators: [
    (Story) => (
      <div className="h-96 w-[36rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FittedPhoto>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A photo fitted into its box. */
export const Default: Story = {};
