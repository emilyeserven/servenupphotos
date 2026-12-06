import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { LensFields, NewPhotoLens } from "#components/lens-card";
import { NO_FIELD_RULES } from "#utils/field-rules";
import { storyCombinedPhotos } from "#utils/story-data";

const meta = {
  component: LensFields,
  args: {
    photo: storyCombinedPhotos[0]!,
    value: { customLens: null, manualAperture: false },
    onChange: fn(),
    rules: NO_FIELD_RULES,
    disabled: false,
  },
} satisfies Meta<typeof LensFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking a photo's lens and manual aperture. */
export const Fields: Story = {};

/** A manual aperture set by a field rule, such as a custom lens's. */
export const SetByRules: Story = {
  args: {
    rules: { rules: [() => ({ aperture: null, manualAperture: true })], frozen: false },
  },
};

/** The lens choice for a photo being added. */
export const NewPhoto: Story = {
  render: () => (
    <NewPhotoLens
      photo={storyCombinedPhotos[0]!}
      rules={NO_FIELD_RULES}
      onChange={fn()}
      saved={false}
    />
  ),
};
