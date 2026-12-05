import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GeneratePageMenu } from "#routes/books/$id/-components/GeneratePageMenu";

const meta = { component: GeneratePageMenu, args: { onAdd: fn() } } satisfies Meta<
  typeof GeneratePageMenu
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The menu of pages the book can make for itself, such as the Places Index. */
export const Default: Story = {};
