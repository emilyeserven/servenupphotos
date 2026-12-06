import type { Meta, StoryObj } from "@storybook/react-vite";
import { LocalizationsPage } from "#routes/places/localizations/-components/LocalizationsPage";

const meta = { component: LocalizationsPage } satisfies Meta<typeof LocalizationsPage>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Localizations page, a card per kind of place. */
export const Default: Story = {};
