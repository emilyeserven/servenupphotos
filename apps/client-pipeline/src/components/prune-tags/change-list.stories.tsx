import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  ChangeRow,
  Note,
  NoteSection,
  PruneSections,
  ReviewSave,
  Section,
} from "#components/prune-tags/change-list";
import { storyPrunePreview, storyToggle } from "#utils/story-tag-library";

const meta = {
  component: PruneSections,
  args: { preview: storyPrunePreview, toggle: storyToggle },
} satisfies Meta<typeof PruneSections>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The merges, removals and moves. */
export const Default: Story = {};

/** The LLM's notes on photos. */
export const Notes: Story = {
  render: (args) => <NoteSection notes={storyPrunePreview.notes} toggle={args.toggle} />,
};

/** A section with one change. */
export const OneSection: Story = {
  render: () => (
    <Section title="Merge">
      {[
        <ChangeRow
          key="night-sky"
          id="night-sky"
          reason="Both are photos at night."
          {...storyToggle}
        >
          <span>night-sky into night</span>
        </ChangeRow>,
      ]}
    </Section>
  ),
};

/** A note under a section. */
export const NoteText: Story = { render: () => <Note>Merged tags keep their photos.</Note> };

/** The end of the review. */
export const Save: Story = {
  render: () => (
    <ReviewSave
      skipped={storyPrunePreview.skipped}
      save={{}}
      changes={3}
      disabled={false}
      apply={{ isPending: false, error: null, mutate: fn() }}
    />
  ),
};
