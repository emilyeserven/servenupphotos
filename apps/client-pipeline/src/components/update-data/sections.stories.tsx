import type { Meta, StoryObj } from "@storybook/react-vite";
import { SectionNav } from "#components/section-nav";
import { updateDataSections } from "#components/update-data/sections";

/** The Update Data sections, as the page's side list. */
function Sections() {
  return (
    <SectionNav
      name="Update Data"
      sections={updateDataSections}
      to="/update-data/$section"
      current={updateDataSections[0]?.slug}
    />
  );
}

const meta = { component: Sections } satisfies Meta<typeof Sections>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every Update Data section. */
export const Default: Story = {};
