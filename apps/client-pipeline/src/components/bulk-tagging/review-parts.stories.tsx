import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMutation } from "@tanstack/react-query";
import { fn } from "storybook/test";
import { PlanNotes, PlannedPhoto, SaveReviewed } from "#components/bulk-tagging/review-parts";
import type { PendingSave } from "#queries/scan-changes";
import { storyBulkTagPhoto } from "#utils/story-data";

const photo = storyBulkTagPhoto(0);
const plan = {
  path: photo.path,
  name: photo.name,
  add: ["night", "reflections"],
  already: ["alley"],
  skipped: [{ name: "misc", reason: "Not a tag." }],
};

const meta = {
  component: PlannedPhoto,
  args: {
    plan,
    title: "Lanterns at dusk",
    noun: "tag",
    label: (id) => id,
    fresh: new Set(["reflections"]),
    dropped: new Set(),
    removed: new Set(),
    disabled: false,
    onToggle: fn(),
  },
} satisfies Meta<typeof PlannedPhoto>;

export default meta;

type Story = StoryObj<typeof meta>;

/** One photo's planned tags. */
export const Default: Story = {};

/** The notes on what a plan left out. */
export const Notes: Story = { render: () => <PlanNotes plan={plan} /> };

/** The button that saves the reviewed changes. */
function Save() {
  const apply = useMutation({
    mutationFn: async (_save: { photos: unknown[] }): Promise<PendingSave> => ({
      branch: "photo-data",
      changes: [],
    }),
  });
  return (
    <SaveReviewed
      apply={apply}
      save={{ photos: [] }}
      noun="tags"
      busy={false}
      done={(data) => <p className="text-sm">Saved to {data.branch}.</p>}
    />
  );
}

/** Saving the reviewed changes. */
export const Saving: Story = { render: () => <Save /> };
