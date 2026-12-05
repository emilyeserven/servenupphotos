import type { Meta, StoryObj } from "@storybook/react-vite";
import { Heart } from "lucide-react";
import { fn } from "storybook/test";
import { PhotoPop } from "#components/photo-pop";

const meta = {
  component: PhotoPop,
  args: { pop: { icon: Heart, filled: true }, onDone: fn() },
  decorators: [
    (Story) => (
      <div className="relative h-60 bg-slate-800">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PhotoPop>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A filled heart popping over the photo, as a like does. */
export const Default: Story = {};
