import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Busy, EntryEditorButtons, RemoveEntryButton, SaveNote } from "#components/entry-buttons";
import { deleteCaptionTemplateMutation, saveCaptionTemplateMutation } from "#queries/captions";
import type { CaptionTemplate } from "@servenup/shared/utils/caption-place-form";

/** What saving or removing a caption template answers. */
type TemplateResult = Awaited<
  ReturnType<NonNullable<typeof saveCaptionTemplateMutation.mutationFn>>
>;

const template: CaptionTemplate = {
  id: "instagram",
  name: "Instagram",
  platform: "instagram",
  template: "{title} in {city}",
};

const meta = {
  component: EntryEditorButtons<CaptionTemplate, TemplateResult, TemplateResult>,
  args: {
    next: { ...template, template: "{title}, {city}" },
    saved: template,
    save: saveCaptionTemplateMutation,
    remove: deleteCaptionTemplateMutation,
    saveLabel: "Save template",
    removeLabel: "Remove template",
    onSaved: fn(),
    onRemoved: fn(),
  },
} satisfies Meta<typeof EntryEditorButtons<CaptionTemplate, TemplateResult, TemplateResult>>;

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
      label="Remove template"
      remove={{ isPending: false, error: null, mutate: fn() }}
      whyKeep="3 photos use this template."
    />
  ),
};

/** The spinner and note shown beside the buttons. */
export const Notes: Story = {
  render: () => (
    <div className="flex items-center gap-3">
      <Busy busy />
      <SaveNote error={null} why="Give the template a name first." />
    </div>
  ),
};
