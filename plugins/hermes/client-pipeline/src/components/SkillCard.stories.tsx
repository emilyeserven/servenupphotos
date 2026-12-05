import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkillCard } from "#components/SkillCard";

const meta = { component: SkillCard } satisfies Meta<typeof SkillCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The pipeline's skill, ready to copy into Hermes. */
export const Default: Story = {};
