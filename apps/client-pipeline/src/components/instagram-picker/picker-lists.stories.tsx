import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PickerFilters, PickerLists } from "#components/instagram-picker/picker-lists";
import { usePickerPhotos } from "#components/instagram-picker/use-picker-photos";
import { DecidedPhotoFiles } from "#components/photo-files";
import type { SocialPhoto } from "#queries/publish";

/** The picker's lists for a day, from the decided photos. */
function Lists({ photos, filters }: { photos: SocialPhoto[]; filters: boolean }) {
  const picker = usePickerPhotos(photos, {}, "2026-12-08");
  if (filters) return <PickerFilters filters={picker.filters} />;
  return (
    <PickerLists picker={picker} unsaved={{}} current={undefined} dayName="Tuesday" onPick={fn()} />
  );
}

/** The lists, once the photo files are read. */
function Picker({ filters }: { filters: boolean }) {
  return (
    <DecidedPhotoFiles>{(photos) => <Lists photos={photos} filters={filters} />}</DecidedPhotoFiles>
  );
}

const meta = { component: Picker, args: { filters: false } } satisfies Meta<typeof Picker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photos to pick from for a day. */
export const Default: Story = {};

/** The search and filters over them. */
export const Filters: Story = { args: { filters: true } };
