import type { Meta, StoryObj } from "@storybook/react-vite";
import { Database, Palette, Tags } from "lucide-react";
import { SectionNav } from "#components/section-nav";

const meta = {
  component: SectionNav,
  args: {
    name: "Update Data",
    to: "/update-data/$section",
    current: "colors",
    sections: [
      { slug: "missing-fields", title: "Missing fields", icon: Database },
      { slug: "colors", title: "Colors", icon: Palette },
      { slug: "tags", title: "Tags", icon: Tags, heading: "Groups" },
    ],
  },
} satisfies Meta<typeof SectionNav>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Update Data sections, on Colors. */
export const Default: Story = {};
