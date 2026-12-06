import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TagSearchBox } from "#routes/tags/-components/TagSearchBox";

const meta = { component: TagSearchBox, args: { value: "", onChange: fn() } } satisfies Meta<
  typeof TagSearchBox
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The empty search box. */
export const Default: Story = {};

/** A search typed in. */
export const Typed: Story = { args: { value: "temple" } };
