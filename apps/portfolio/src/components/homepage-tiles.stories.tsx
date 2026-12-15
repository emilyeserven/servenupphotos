import type { Meta, StoryObj } from "@storybook/react-vite";
import { HomepageTiles } from "#components/homepage-tiles";
import { mainViews } from "#utils/portfolio-views";

const meta = {
  component: HomepageTiles,
  args: { views: mainViews, className: "justify-center" },
  parameters: { backgrounds: { value: "dark" } },
  decorators: [
    (Story) => (
      <div className="bg-slate-700 p-6 text-white">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof HomepageTiles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The main views' tiles, centered. */
export const Default: Story = {};

/** The tiles lined up on the right. */
export const Right: Story = { args: { className: "justify-end" } };
