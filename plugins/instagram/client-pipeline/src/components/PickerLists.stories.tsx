import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PickerFilters, PickerLists } from "#components/PickerLists";
import { usePickerPhotos } from "#hooks/use-picker-photos";
import { type CalendarPhoto, withDays } from "#utils/instagram-files";
import { DecidedPhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";

/** The picker's lists for a day, from the decided photos. */
function Lists({ photos, filters }: { photos: CalendarPhoto[]; filters: boolean }) {
  const picker = usePickerPhotos(photos, {}, "2026-12-08");
  if (filters) return <PickerFilters filters={picker.filters} />;
  return (
    <PickerLists picker={picker} unsaved={{}} current={undefined} dayName="Tuesday" onPick={fn()} />
  );
}

/** The lists, once the photo files are read. */
function Picker({ filters }: { filters: boolean }) {
  return (
    <DecidedPhotoFiles>
      {(photos) => <Lists photos={withDays(photos, new Map())} filters={filters} />}
    </DecidedPhotoFiles>
  );
}

const meta = { component: Picker, args: { filters: false } } satisfies Meta<typeof Picker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos to pick from for a day. */
export const Default: Story = {};

/** The search and filters over them. */
export const Filters: Story = { args: { filters: true } };
