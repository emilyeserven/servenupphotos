import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TypeNudge } from "#components/TypeNudge";
import { storyGraph, storyGraphPhotos } from "#utils/story-graph";

const meta = {
  component: TypeNudge,
  args: {
    armed: true,
    config: storyGraph({ type: "pie", x: "camera" }),
    list: storyGraphPhotos,
    onSwitch: fn(),
    onDismiss: fn(),
  },
} satisfies Meta<typeof TypeNudge>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A nudge toward a better type of graph after the axes change. */
export const Default: Story = {};
