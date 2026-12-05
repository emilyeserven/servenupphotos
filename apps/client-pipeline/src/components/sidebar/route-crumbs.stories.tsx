import type { Meta, StoryObj } from "@storybook/react-vite";
import { type Crumb, fixedCrumbs } from "#components/sidebar/route-crumbs";

const Settings = fixedCrumbs("Settings", "GitHub");

/** A page's breadcrumbs as a line of text. */
function Crumbs() {
  return (
    <Settings>
      {(crumbs: Crumb[]) => (
        <p className="text-sm">{crumbs.map((crumb) => crumb.title).join(" › ")}</p>
      )}
    </Settings>
  );
}

const meta = { component: Crumbs } satisfies Meta<typeof Crumbs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The breadcrumbs of a page with fixed titles. */
export const Default: Story = {};
