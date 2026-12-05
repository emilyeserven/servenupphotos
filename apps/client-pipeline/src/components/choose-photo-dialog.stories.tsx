import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChangePhotoButton, SavedPhotoCard } from "#components/choose-photo-dialog";

const meta = { component: ChangePhotoButton } satisfies Meta<typeof ChangePhotoButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The button that opens the dialog to choose another photo. */
export const Default: Story = {};

/** The card that picks a saved photo to edit. */
export const SavedCard: Story = { render: () => <SavedPhotoCard /> };
