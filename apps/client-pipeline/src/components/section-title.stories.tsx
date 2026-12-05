import type { Meta, StoryObj } from "@storybook/react-vite";
import { SectionTitle } from "#components/section-title";

const meta = { component: SectionTitle, args: { children: "Photo details" } } satisfies Meta<
  typeof SectionTitle
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A small section title. */
export const Default: Story = {};

/** A large one. */
export const Large: Story = { args: { as: "h2", size: "lg" } };
