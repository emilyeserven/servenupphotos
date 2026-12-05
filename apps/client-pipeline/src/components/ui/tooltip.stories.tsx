import type { Meta, StoryObj } from "@storybook/react-vite";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "#components/ui/tooltip";

const meta = { component: Tooltip, args: { open: true } } satisfies Meta<typeof Tooltip>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A tooltip over an info icon. */
export const Default: Story = {
  render: (args) => (
    <div className="p-12">
      <Tooltip {...args}>
        <TooltipTrigger aria-label="About Commit">
          <Info className="size-4" />
        </TooltipTrigger>
        <TooltipContent>Commit saves every waiting change in one commit.</TooltipContent>
      </Tooltip>
    </div>
  ),
};
