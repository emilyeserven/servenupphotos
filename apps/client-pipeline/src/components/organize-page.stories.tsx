import type { Meta, StoryObj } from "@storybook/react-vite";
import { GitHubGate, GroupPage } from "#components/organize-page";

const meta = { component: GroupPage, args: { kind: "albums" } } satisfies Meta<typeof GroupPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Albums page. */
export const Albums: Story = {};

/** The Tags page. */
export const Tags: Story = { args: { kind: "tags" } };

/** What shows once GitHub is set up. */
export const Gate: Story = {
  render: () => <GitHubGate>{(folder) => <p className="text-sm">Reading {folder}.</p>}</GitHubGate>,
};
