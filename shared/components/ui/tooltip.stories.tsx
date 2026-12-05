import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "#components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "#components/ui/tooltip";

const meta = { component: Tooltip, args: { defaultOpen: true } } satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A tooltip shown over a button. */
export const Default: Story = {
  render: (args) => (
    <div className="p-10">
      <Tooltip {...args}>
        <TooltipTrigger asChild>
          <Button variant="outline">Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>What the button does.</TooltipContent>
      </Tooltip>
    </div>
  ),
};
