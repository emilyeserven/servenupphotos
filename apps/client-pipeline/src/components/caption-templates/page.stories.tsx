import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaptionTemplatesPage } from "#components/caption-templates/page";

const meta = { component: CaptionTemplatesPage } satisfies Meta<typeof CaptionTemplatesPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Caption Templates page. */
export const Default: Story = {};
