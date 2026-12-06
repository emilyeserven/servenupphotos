import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LensSection } from "#components/edit-in-flight/lens-section";
import { NO_FIELD_RULES } from "#utils/field-rules";
import { storyCombinedPhotos } from "#utils/story-data";

const meta = {
  component: LensSection,
  args: {
    photo: storyCombinedPhotos[0]!,
    value: { customLens: null, manualAperture: false },
    onChange: fn(),
    rules: NO_FIELD_RULES,
    defaultOpen: true,
    disabled: false,
  },
} satisfies Meta<typeof LensSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Choosing the photo's lens. */
export const Default: Story = {};
