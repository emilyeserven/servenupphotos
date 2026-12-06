import type { Meta, StoryObj } from "@storybook/react-vite";
import { ZoneFocus } from "#routes/site-spotlight/-components/ZoneFocus";
import { spotlightZones } from "#utils/site-spotlight";
import { storyCombinedPhotos } from "@servenup/client-pipeline/src/utils/story-data";

const meta = {
  component: ZoneFocus,
  args: { zone: spotlightZones[0]!, photos: storyCombinedPhotos.slice(0, 6) },
} satisfies Meta<typeof ZoneFocus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking the focus of a spotlight zone's photos. */
export const Default: Story = {};
