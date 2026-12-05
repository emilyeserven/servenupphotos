import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DrawerLayout, PhotoDrawer } from "#components/PhotoDrawer";
import { withDays } from "#utils/instagram-files";
import { DecidedPhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";

/** The drawer of decided photos beside a week of days. */
function Drawer() {
  return (
    <DecidedPhotoFiles>
      {(photos) => (
        <PhotoDrawer
          photos={withDays(photos, new Map())}
          unsaved={{}}
          byDay={new Map()}
          notStored={new Map()}
          days={["2026-12-07", "2026-12-08", "2026-12-09"]}
          today="2026-12-05"
          onSchedule={fn()}
          onClose={fn()}
        />
      )}
    </DecidedPhotoFiles>
  );
}

const meta = { component: Drawer } satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photo drawer. */
export const Default: Story = {};

/** The drawer beside the calendar. */
export const Layout: Story = {
  render: () => (
    <DrawerLayout drawer={<div className="bg-muted h-64 rounded" />}>
      <div className="h-64 rounded border" />
    </DrawerLayout>
  ),
};
