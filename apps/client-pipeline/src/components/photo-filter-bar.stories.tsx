import type { Meta, StoryObj } from "@storybook/react-vite";
import { PhotoFilterBar, usePhotoFilters } from "#components/photo-filter-bar";

/** The filter bar, with its filters kept in the story's URL. */
function FilterBar({ shown, total }: { shown: number; total: number }) {
  const { filters } = usePhotoFilters();
  return <PhotoFilterBar filters={filters} shown={shown} total={total} />;
}

const meta = { component: FilterBar, args: { shown: 24, total: 40 } } satisfies Meta<
  typeof FilterBar
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Showing 24 of 40 photos. */
export const Default: Story = {};
