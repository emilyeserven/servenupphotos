import type { Meta, StoryObj } from "@storybook/react-vite";
import { LocalizationFields, useLocalizationDraft } from "#components/localization-fields";

/** The romanization, pronunciation and local script fields for a place. */
function Fields({ disabled }: { disabled: boolean }) {
  const draft = useLocalizationDraft({
    id: "city-kyoto",
    type: "city",
    name: "Kyoto",
    romanization: "Kyōto",
    pronunciation: "kyoːto",
    localScript: "京都",
  });
  return <LocalizationFields draft={draft} idPrefix="story" disabled={disabled} />;
}

const meta = { component: Fields, args: { disabled: false } } satisfies Meta<typeof Fields>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A place's names in other scripts. */
export const Default: Story = {};
