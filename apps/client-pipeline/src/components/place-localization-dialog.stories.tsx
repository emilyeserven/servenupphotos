import type { Meta, StoryObj } from "@storybook/react-vite";
import { PlaceLocalizationDialog } from "#components/place-localization-dialog";
import { storyPlaces } from "#utils/story-data";

const meta = {
  component: PlaceLocalizationDialog,
  args: { place: storyPlaces[0]!, disabled: false },
} satisfies Meta<typeof PlaceLocalizationDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens a place's names in other languages. */
export const Default: Story = {};
