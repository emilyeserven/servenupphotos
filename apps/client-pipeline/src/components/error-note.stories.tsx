import type { Meta, StoryObj } from "@storybook/react-vite";
import { ErrorNote } from "#components/error-note";

const meta = {
  component: ErrorNote,
  args: { error: "Couldn't reach the backend." },
} satisfies Meta<typeof ErrorNote>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A failure written as a sentence. */
export const Message: Story = {};

/** A failed request's error after words saying what was being done. */
export const WithLead: Story = {
  args: { lead: "Couldn't commit ALLPHOTOS.json:", error: new Error("the branch moved on") },
};
