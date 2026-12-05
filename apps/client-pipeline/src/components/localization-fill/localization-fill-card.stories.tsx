import type { Meta, StoryObj } from "@storybook/react-vite";
import { LocalizationFillCard } from "#components/localization-fill/localization-fill-card";

const meta = { component: LocalizationFillCard } satisfies Meta<typeof LocalizationFillCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The tool that fills in place names in other languages. */
export const Default: Story = {};
