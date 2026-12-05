import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "#components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "#components/ui/popover";

const meta = { component: Popover, args: { defaultOpen: true } } satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A pipeline popover opened from a button. */
export const Default: Story = {
  render: (args) => (
    <div className="pb-24">
      <Popover {...args}>
        <PopoverTrigger asChild>
          <Button variant="outline">Filters</Button>
        </PopoverTrigger>
        <PopoverContent className="text-sm">The filters go here.</PopoverContent>
      </Popover>
    </div>
  ),
};
