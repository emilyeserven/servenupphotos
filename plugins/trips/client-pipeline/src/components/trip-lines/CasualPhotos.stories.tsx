import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CasualPhotos } from "#components/trip-lines/CasualPhotos";
import { StoryTripLineDay } from "#utils/StoryTripLineDay";

/** The photos taken at the day's first stop. */
function Casual() {
  return (
    <StoryTripLineDay>
      {({ day, visits }) =>
        visits[0] ? (
          <CasualPhotos day={day.day} visit={visits[0]} onChange={fn()} />
        ) : (
          <p className="text-sm">No stops.</p>
        )
      }
    </StoryTripLineDay>
  );
}

const meta = { component: Casual } satisfies Meta<typeof Casual>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A stop's casual photos. */
export const Default: Story = {};
