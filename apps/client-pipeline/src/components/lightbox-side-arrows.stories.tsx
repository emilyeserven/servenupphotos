import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LightboxSideArrows } from "#components/lightbox-side-arrows";

const meta = {
  component: LightboxSideArrows,
  args: { onStep: fn() },
  decorators: [
    (Story) => (
      <div className="relative h-60 bg-slate-800">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LightboxSideArrows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The arrows on each side of a full-size photo. */
export const Default: Story = {};
