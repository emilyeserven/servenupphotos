import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CropOverlays,
  OverlayToggles,
  useOverlays,
} from "#components/thumbnail-crop/crop-overlays";

/** The overlay toggles, and the overlays they draw on a square. */
function Overlays() {
  const [overlays, toggle] = useOverlays();
  return (
    <div className="flex flex-col gap-3">
      <OverlayToggles overlays={overlays} onToggle={toggle} />
      <div className="bg-muted relative size-64">
        <CropOverlays overlays={overlays} />
      </div>
    </div>
  );
}

const meta = { component: Overlays } satisfies Meta<typeof Overlays>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The guides drawn over the crop. */
export const Default: Story = {};
