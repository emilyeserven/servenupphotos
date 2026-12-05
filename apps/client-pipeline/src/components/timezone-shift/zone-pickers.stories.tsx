import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ZoneField, ZonePickers, zoneOptions } from "#components/timezone-shift/zone-pickers";

const meta = {
  component: ZonePickers,
  args: {
    zones: { start: "America/New_York", end: "Asia/Tokyo" },
    onChange: fn(),
    day: "2026-09-22",
  },
} satisfies Meta<typeof ZonePickers>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Flying from New York to Tokyo. */
export const Default: Story = {};

/** One zone field. */
export const Field: Story = {
  render: () => (
    <ZoneField
      id="story-zone"
      label="Ending zone"
      help="Where the trip ends."
      options={zoneOptions("2026-09-22")}
      value="Asia/Tokyo"
      offset="+09:00"
      onChange={fn()}
    />
  ),
};
