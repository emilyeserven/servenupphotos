import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageNamesCard } from "#components/image-names-card";

const meta = { component: ImageNamesCard } satisfies Meta<typeof ImageNamesCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Naming each photo's image in R2 after its title. */
export const Default: Story = {};
