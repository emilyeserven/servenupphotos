import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  GroupPickerPart,
  type GroupPickerProps,
  useSections,
} from "#components/group-picker-parts";
import { photos } from "#utils/all-photos";

/** The picker's sections, the way `GroupPicker` makes them, with the first one's choices shown. */
function FirstSection(props: GroupPickerProps) {
  const [section] = useSections(props);
  return section ? <GroupPickerPart section={section} {...props} /> : null;
}

const meta = {
  component: FirstSection,
  args: { facet: photos, filters: {}, setFilters: fn() },
} satisfies Meta<typeof FirstSection>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The albums section's choices. */
export const Albums: Story = {};
