import type { Meta, StoryObj } from "@storybook/react-vite";
import { TripDayCrumbs } from "#components/TripsCrumbs";
import type { Crumb } from "@servenup/client-pipeline/src/components/sidebar/route-crumbs";

/** A day's breadcrumbs as a line of text. */
function Crumbs() {
  return (
    <TripDayCrumbs>
      {(crumbs: Crumb[]) => (
        <p className="text-sm">{crumbs.map((crumb) => crumb.title).join(" › ")}</p>
      )}
    </TripDayCrumbs>
  );
}

const meta = {
  component: Crumbs,
  parameters: { route: { path: "/trips/$day/$part", url: "/trips/2026-09-22/route" } },
} satisfies Meta<typeof Crumbs>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A day's Route page: the day, then the page. */
export const Default: Story = {};
