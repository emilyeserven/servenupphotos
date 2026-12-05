import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { HideOnPortfolioCheckbox } from "#components/hide-on-portfolio-checkbox";

const meta = {
  component: HideOnPortfolioCheckbox,
  args: { checked: false, what: "album", onChange: fn() },
} satisfies Meta<typeof HideOnPortfolioCheckbox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Shown on the portfolio. */
export const Default: Story = {};

/** Hidden from the portfolio. */
export const Hidden: Story = { args: { checked: true } };
