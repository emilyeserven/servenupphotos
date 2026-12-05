import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NewGroupForm } from "#components/organize-page/new-group-form";

const meta = {
  component: NewGroupForm,
  args: { kind: "albums", folder: "apps/portfolio/src/data/albums", onSaved: fn() },
} satisfies Meta<typeof NewGroupForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The new album form. */
export const Default: Story = {};

/** The new tag form. */
export const Tag: Story = { args: { kind: "tags", folder: "apps/portfolio/src/data/tags" } };
