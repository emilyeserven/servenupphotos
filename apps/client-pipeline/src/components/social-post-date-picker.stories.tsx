import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { SocialPostDatePicker } from "#components/social-post-date-picker";

const meta = {
  component: SocialPostDatePicker,
  args: {
    id: "story-post-date",
    value: "2026-12-08",
    disabled: false,
    onChange: fn(),
    usedDays: new Map([["2026-12-10", ["kyoto-lanterns"]]]),
  },
} satisfies Meta<typeof SocialPostDatePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A chosen day, with another day already used. */
export const Default: Story = {};
