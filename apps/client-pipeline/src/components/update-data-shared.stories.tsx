import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  CommitSuccess,
  FileDetails,
  OptionCheckbox,
  PreviewDestination,
  SaveButton,
  ScanPreviewBody,
  Unreadable,
} from "#components/update-data-shared";

const scan = {
  repo: "emilyeserven/servenupphotos",
  folder: "apps/portfolio/src/data/photos",
  branch: "photo-data",
  pullRequest: { number: 812, url: "https://github.com/emilyeserven/servenupphotos/pull/812" },
  photoFiles: 412,
  unreadable: [],
};

const meta = {
  component: ScanPreviewBody,
  args: {
    scan,
    changed: 12,
    headline: "get their missing fields filled",
    children: <p className="text-sm">The files.</p>,
  },
} satisfies Meta<typeof ScanPreviewBody>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A preview of 12 changed files. */
export const Default: Story = {};

/** Where the changes go. */
export const Destination: Story = { render: () => <PreviewDestination scan={scan} /> };

/** Files that couldn't be read. */
export const UnreadableFiles: Story = {
  render: () => (
    <Unreadable
      files={[{ path: "apps/portfolio/src/data/photos/broken.json", error: "Not JSON." }]}
    />
  ),
};

/** What shows once the changes are saved. */
export const Saved: Story = {
  render: () => (
    <CommitSuccess result={{ branch: "photo-data", changes: [] }}>
      <span>12 files saved.</span>
    </CommitSuccess>
  ),
};

/** One changed file. */
export const File: Story = {
  render: () => (
    <FileDetails
      path="apps/portfolio/src/data/photos/DSCF1234.json"
      note="Average color"
      swatch="#7a5c8f"
    >
      <p className="text-sm">The change.</p>
    </FileDetails>
  ),
};

/** An option. */
export const Option: Story = {
  render: () => (
    <OptionCheckbox
      label="Overwrite"
      hint="Replace colors that are set."
      checked={false}
      disabled={false}
      onChange={fn()}
    />
  ),
};

/** The save button. */
export const Save: Story = {
  render: () => (
    <SaveButton
      label="Save 12 files"
      disabled={false}
      pending={false}
      error={null}
      onClick={fn()}
    />
  ),
};
