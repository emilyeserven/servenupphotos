import type { Meta, StoryObj } from "@storybook/react-vite";
import { FloatingSaveButton } from "#routes/places/-components/FloatingSaveButton";

const meta = {
  component: FloatingSaveButton,
  args: { form: "story-form", disabled: false, busy: false },
} satisfies Meta<typeof FloatingSaveButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The floating Save button. */
export const Default: Story = {};

/** While saving. */
export const Busy: Story = { args: { busy: true } };
