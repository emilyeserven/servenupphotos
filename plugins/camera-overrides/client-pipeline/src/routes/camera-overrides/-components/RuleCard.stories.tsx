import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { RuleCard } from "#routes/camera-overrides/-components/RuleCard";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: RuleCard,
  args: {
    index: 0,
    rule: { when: { field: "lens", value: "21.0 mm" }, set: { lens: "7Artisans 12mm f/2.8" } },
    photos: storyCombinedPhotos.slice(0, 20),
    subject: "lens",
    onChange: fn(),
  },
} satisfies Meta<typeof RuleCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A rule that renames a lens. */
export const Default: Story = {};

/** A rule for every photo. */
export const Always: Story = { args: { rule: { when: null, set: { manualAperture: true } } } };
