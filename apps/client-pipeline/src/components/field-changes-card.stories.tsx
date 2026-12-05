import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageNamesCard } from "#components/image-names-card";

// FieldChangesCard is generic over the scan it previews, so its story is the card that uses it.
const meta = { component: ImageNamesCard } satisfies Meta<typeof ImageNamesCard>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A preview of the fields a scan would change, here image names, with Apply. */
export const Default: Story = {};
