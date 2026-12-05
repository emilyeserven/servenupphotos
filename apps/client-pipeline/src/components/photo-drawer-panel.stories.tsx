import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoDrawerPanel } from "#components/photo-drawer-panel";
import { DecidedPhotoFiles } from "#components/photo-files";

/** The drawer with every decided photo, the first two already used. */
function Drawer({ inOrder }: { inOrder: boolean }) {
  return (
    <DecidedPhotoFiles>
      {(photos) => (
        <PhotoDrawerPanel
          photos={photos}
          used={new Set(photos.slice(0, 2).map((photo) => photo.path))}
          onPick={fn()}
          onClose={fn()}
          dragType="story/photo"
          words={{
            help: "Drag a photo onto a day.",
            showUsed: "Show used photos",
            usedBadge: "Used",
          }}
          inOrder={inOrder}
        />
      )}
    </DecidedPhotoFiles>
  );
}

const meta = { component: Drawer, args: { inOrder: false } } satisfies Meta<typeof Drawer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The photo drawer. */
export const Default: Story = {};

/** The photos in the order they were taken. */
export const InOrder: Story = { args: { inOrder: true } };
