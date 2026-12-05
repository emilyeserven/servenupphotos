import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Busy, EntryEditorButtons, RemoveEntryButton, SaveNote } from "#components/entry-buttons";
import { type CustomLens, deleteLensMutation, saveLensMutation } from "#queries/lenses";

/** What saving or removing a lens answers. */
type LensResult = Awaited<ReturnType<NonNullable<typeof saveLensMutation.mutationFn>>>;

const lens: CustomLens = {
  id: "7artisans-12mm",
  name: "7Artisans 12mm F2.8",
  description: "",
  focalLength: 12,
  aperture: null,
  manualAperture: true,
};

const meta = {
  component: EntryEditorButtons<CustomLens, LensResult, LensResult>,
  args: {
    next: { ...lens, description: "Manual wide angle" },
    saved: lens,
    save: saveLensMutation,
    remove: deleteLensMutation,
    saveLabel: "Save lens",
    removeLabel: "Remove lens",
    onSaved: fn(),
    onRemoved: fn(),
  },
} satisfies Meta<typeof EntryEditorButtons<CustomLens, LensResult, LensResult>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Save and Remove for an entry with changes. */
export const Default: Story = {};

/** A new entry that hasn't been saved. */
export const New: Story = { args: { saved: undefined } };

/** The remove button, with why it can't remove. */
export const Remove: Story = {
  render: () => (
    <RemoveEntryButton
      label="Remove lens"
      remove={{ isPending: false, error: null, mutate: fn() }}
      whyKeep="3 photos use this lens."
    />
  ),
};

/** The spinner and note shown beside the buttons. */
export const Notes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Busy busy />
      <SaveNote error={null} why="Give the lens a name first." />
    </div>
  ),
};
