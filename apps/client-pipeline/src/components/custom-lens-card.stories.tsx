import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CustomLensFields, CustomLensesNote, NewPhotoLens } from "#components/custom-lens-card";
import { storyCombinedPhotos } from "#utils/story-data";

const lenses = [
  {
    id: "7artisans-12mm",
    name: "7Artisans 12mm F2.8",
    description: "Manual wide angle",
    focalLength: 12,
    aperture: null,
    manualAperture: true,
  },
];

const meta = {
  component: CustomLensFields,
  args: {
    value: { customLens: null, manualAperture: false },
    onChange: fn(),
    lenses,
    disabled: false,
  },
} satisfies Meta<typeof CustomLensFields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking a custom lens for a photo. */
export const Fields: Story = {};

/** A custom lens picked. */
export const Picked: Story = {
  args: { value: { customLens: "7artisans-12mm", manualAperture: true } },
};

/** The note about where custom lenses are made. */
export const Note: Story = { render: () => <CustomLensesNote /> };

/** The lens choice for a photo being added. */
export const NewPhoto: Story = {
  render: () => (
    <NewPhotoLens photo={storyCombinedPhotos[0]!} lenses={lenses} onChange={fn()} saved={false} />
  ),
};
