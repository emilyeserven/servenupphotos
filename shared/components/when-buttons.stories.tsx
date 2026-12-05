import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ChoiceGrid, HourRows, MonthColumns, ToggleButton } from "#components/when-buttons";
import { photos } from "#utils/all-photos";
import { DAYPARTS, SEASONS, WEEKDAYS } from "#utils/when-filters";

const meta = {
  component: ToggleButton,
  args: { label: "Jun", title: "June", count: 24, on: false, onClick: fn() },
} satisfies Meta<typeof ToggleButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A month that isn't picked. */
export const Toggle: Story = {};

/** A picked month. */
export const ToggleOn: Story = { args: { on: true } };

/** The weekdays as a grid of buttons, with Saturday picked. */
export const Weekdays: Story = {
  render: () => (
    <ChoiceGrid
      photos={photos}
      chosen={["6"]}
      onChange={fn()}
      choices={WEEKDAYS}
      columns="grid-cols-7"
    />
  ),
};

/** The months in a column for each season. */
export const Months: Story = {
  render: () => (
    <MonthColumns photos={photos} chosen={["3", "4"]} onChange={fn()} seasons={SEASONS} />
  ),
};

/** The hours in a row for each part of the day. */
export const Hours: Story = {
  render: () => <HourRows photos={photos} chosen={[]} onChange={fn()} dayparts={DAYPARTS} />,
};
