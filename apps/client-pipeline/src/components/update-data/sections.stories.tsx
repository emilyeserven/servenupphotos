import type { Meta, StoryObj } from "@storybook/react-vite";
import { SectionNav } from "#components/section-nav";
import { tagTools, updateDataSections } from "#components/update-data/sections";

/** The Update Data sections, or the Tag Tools, as the page's side list. */
function Sections({ tools }: { tools: boolean }) {
  return tools ? (
    <SectionNav
      name="Tag Tools"
      sections={tagTools}
      to="/update-data/$section"
      current={tagTools[0]?.slug}
    />
  ) : (
    <SectionNav
      name="Update Data"
      sections={updateDataSections}
      to="/update-data/$section"
      current={updateDataSections[0]?.slug}
    />
  );
}

const meta = { component: Sections, args: { tools: false } } satisfies Meta<typeof Sections>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every Update Data section. */
export const Default: Story = {};

/** Every Tag Tool. */
export const TagTools: Story = { args: { tools: true } };
