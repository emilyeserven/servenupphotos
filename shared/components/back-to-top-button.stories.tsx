import type { Meta, StoryObj } from "@storybook/react-vite";
import { BackToTopButton, ScrollButton } from "#components/back-to-top-button";

const meta = { component: BackToTopButton } satisfies Meta<typeof BackToTopButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The floating button, which shows once the page is scrolled down. */
export const Default: Story = {
  render: () => (
    <div className="h-[200vh]">
      <p className="text-sm">Scroll down to show the button.</p>
      <BackToTopButton />
    </div>
  ),
};

/** One scroll button on its own, here the one that goes to the bottom. */
export const ScrollToBottom: Story = {
  render: () => <ScrollButton to="bottom" />,
};
