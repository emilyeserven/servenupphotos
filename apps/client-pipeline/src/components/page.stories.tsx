import type { Meta, StoryObj } from "@storybook/react-vite";
import { Page } from "#components/page";
import { Button } from "#components/ui/button";

const meta = {
  component: Page,
  args: {
    title: "Gallery",
    description: "Every photo in the portfolio as the next Commit will save it.",
    children: <p className="text-sm">The page's content.</p>,
  },
} satisfies Meta<typeof Page>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page with its title and description. */
export const Default: Story = {};

/** A wide page with an action beside the title. */
export const WideWithAction: Story = { args: { wide: true, action: <Button>Commit</Button> } };
