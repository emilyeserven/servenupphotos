import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { OverridesCard } from "#components/edit-in-flight/overrides-card";
import { NO_FIELD_RULES } from "#utils/field-rules";
import { storyCombinedPhotos } from "#utils/story-data";

const meta = {
  component: OverridesCard,
  args: {
    photo: storyCombinedPhotos[0]!,
    settings: { rules: NO_FIELD_RULES, lenses: [] },
    applied: false,
    forced: false,
    onApply: fn(),
    disabled: false,
    children: <p className="text-sm">The lens fields.</p>,
  },
} satisfies Meta<typeof OverridesCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The camera overrides for a photo. */
export const Default: Story = {};

/** Overrides applied. */
export const Applied: Story = { args: { applied: true } };
