import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "#components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "#components/ui/popover";

const meta = { component: Popover, args: { defaultOpen: true } } satisfies Meta<typeof Popover>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A popover opened from a button. */
export const Default: Story = {
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button variant="outline">Open</Button>
      </PopoverTrigger>
      <PopoverContent className="text-sm">What the popover holds.</PopoverContent>
    </Popover>
  ),
};
