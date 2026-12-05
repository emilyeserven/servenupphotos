import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { PlacesBody, PlacesPanel } from "#components/place-columns";
import { Popover, PopoverTrigger } from "#components/ui/popover";
import { photos } from "#utils/all-photos";
import { locationOptions } from "#utils/filter-options";

const options = locationOptions(photos, photos);

const meta = {
  component: PlacesPanel,
  args: { options, selected: [], onChoose: fn(), onClear: fn(), onHover: fn() },
  // The panel is a popover's content, so it opens from a Places button.
  decorators: [
    (Story) => (
      <Popover open>
        <PopoverTrigger className="rounded-md border px-3 py-1 text-sm">Places</PopoverTrigger>
        <Story />
      </Popover>
    ),
  ],
} satisfies Meta<typeof PlacesPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every country, with its states, cities and places in columns. */
export const Panel: Story = {};

/** The first country chosen. */
export const Chosen: Story = { args: { selected: options[0] ? [options[0].id] : [] } };

/** The columns without the panel around them. */
export const Body: Story = {
  render: () => <PlacesBody options={options} onChoose={fn()} />,
};
