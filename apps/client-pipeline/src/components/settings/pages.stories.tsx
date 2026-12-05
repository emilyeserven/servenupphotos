import type { Meta, StoryObj } from "@storybook/react-vite";
import { SectionNav } from "#components/section-nav";
import { FIRST_SETTINGS_PAGE, useSettingsPages } from "#components/settings/pages";

/** The Settings pages, as the page's side list. */
function SettingsPages() {
  const { pages } = useSettingsPages();
  return (
    <SectionNav
      name="Settings"
      sections={pages}
      to="/settings/$section"
      current={FIRST_SETTINGS_PAGE}
    />
  );
}

const meta = { component: SettingsPages } satisfies Meta<typeof SettingsPages>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every Settings page, the plugins' included. */
export const Default: Story = {};
