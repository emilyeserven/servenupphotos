import type { Meta, StoryObj } from "@storybook/react-vite";
import { SpotlightFocus } from "#routes/site-spotlight/-components/SpotlightFocus";
import { spotlightZones } from "#utils/site-spotlight";
import { DecidedPhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";

/** Picking the focus of the first decided photo in the first spotlight zone. */
function Focus() {
  return (
    <DecidedPhotoFiles>
      {(photos) =>
        photos[0] ? <SpotlightFocus photo={photos[0]} zone={spotlightZones[0]!} /> : null
      }
    </DecidedPhotoFiles>
  );
}

const meta = { component: Focus } satisfies Meta<typeof Focus>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking where a spotlight photo is cropped around. */
export const Default: Story = {};
