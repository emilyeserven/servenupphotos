import type { Meta, StoryObj } from "@storybook/react-vite";
import { useLocalizationDrafts } from "#components/localization-drafts";
import { LocalizationRowForms } from "#components/localization-row";
import type { LocalizationRow } from "#utils/place-seeds";

const rows: LocalizationRow[] = [
  { id: "city-kyoto", type: "city", name: "Kyoto", detail: "Japan", photos: 42 },
  { id: "city-osaka", type: "city", name: "Osaka", detail: "Japan", photos: 18 },
];

/** A row of fields for each place. */
function Rows() {
  return <LocalizationRowForms rows={rows} drafts={useLocalizationDrafts(rows)} />;
}

const meta = { component: Rows } satisfies Meta<typeof Rows>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Two cities' names to fill in. */
export const Default: Story = {};
