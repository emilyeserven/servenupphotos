import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PhotoPicker } from "#components/InstagramPhotoPicker";
import { withDays } from "#utils/instagram-files";
import { PhotoFiles } from "@servenup/client-pipeline/src/components/photo-files";

/** The picker for a day, offering every photo file. */
function DayPicker({ day }: { day: string }) {
  return (
    <PhotoFiles>
      {(files) => (
        <PhotoPicker
          day={day}
          byDay={new Map()}
          photos={withDays(files.photos, new Map())}
          unsaved={{}}
          onClose={fn()}
          onSchedule={fn()}
          footer={() => null}
          emptyFooter={() => null}
        />
      )}
    </PhotoFiles>
  );
}

const meta = { component: DayPicker, args: { day: "2026-12-08" } } satisfies Meta<typeof DayPicker>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Picking a photo to post on a day. */
export const Default: Story = {};
