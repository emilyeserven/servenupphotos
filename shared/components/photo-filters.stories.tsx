import type { Meta, StoryObj } from "@storybook/react-vite";
import { MoreFilterControls, NoMatchingPhotos, PhotoFilterBar } from "#components/photo-filters";
import { photos } from "#utils/all-photos";

const meta = { component: PhotoFilterBar, args: { photos } } satisfies Meta<typeof PhotoFilterBar>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The filter row with its Show filters button. */
export const Default: Story = {};

/** The filters always shown, with the search box. */
export const Bare: Story = { args: { bare: true, searchable: true } };

/** The controls in More filters. */
export const MoreControls: Story = {
  render: () => <MoreFilterControls photos={photos} own={{ keys: [], count: 0, children: null }} />,
};

/** The note when no photos match. */
export const NoMatches: Story = { render: () => <NoMatchingPhotos count={2} /> };
