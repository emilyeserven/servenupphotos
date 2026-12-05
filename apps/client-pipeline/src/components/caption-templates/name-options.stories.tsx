import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NameOptions } from "#components/caption-templates/name-options";

const meta = {
  component: NameOptions,
  args: { template: { noBreak: ["New York City"], stateAbbreviations: true }, onChange: fn() },
} satisfies Meta<typeof NameOptions>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Names kept on one line, and states shortened. */
export const Default: Story = {};
