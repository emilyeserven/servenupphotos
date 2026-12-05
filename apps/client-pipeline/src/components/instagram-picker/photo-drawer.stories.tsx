import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  DrawerLayout,
  PhotoDrawer,
  PhotoDrawerToggle,
} from "#components/instagram-picker/photo-drawer";
import { DecidedPhotoFiles } from "#components/photo-files";

/** The drawer of decided photos beside a week of days. */
function Drawer() {
  return (
    <DecidedPhotoFiles>
      {(photos) => (
        <PhotoDrawer
          photos={photos}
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

/** The button that opens and closes it. */
export const Toggle: Story = { render: () => <PhotoDrawerToggle open={false} onToggle={fn()} /> };

/** The drawer beside the calendar. */
export const Layout: Story = {
  render: () => (
    <DrawerLayout drawer={<div className="bg-muted h-64 rounded" />}>
      <div className="h-64 rounded border" />
    </DrawerLayout>
  ),
};
