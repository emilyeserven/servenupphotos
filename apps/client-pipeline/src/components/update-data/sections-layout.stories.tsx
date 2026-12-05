import type { Meta, StoryObj } from "@storybook/react-vite";
import { updateDataSections } from "#components/update-data/sections";
import { SectionCard, SectionsLayout, WithGitHub } from "#components/update-data/sections-layout";

const meta = {
  component: SectionsLayout,
  args: {
    name: "Update Data",
    description: "Tools that change many photo files at once.",
    sections: updateDataSections,
    to: "/update-data/$section",
  },
  parameters: { route: { path: "/update-data/$section", url: "/update-data/colors" } },
} satisfies Meta<typeof SectionsLayout>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Update Data page on Colors. */
export const Default: Story = {};

/** One section's card. */
export const Card: Story = {
  render: () => <SectionCard name="Update Data" sections={updateDataSections} slug="colors" />,
};

/** What shows once GitHub is set up. */
export const GitHub: Story = {
  render: () => (
    <WithGitHub render={(settings) => <p className="text-sm">Reading {settings.github.repo}.</p>} />
  ),
};
