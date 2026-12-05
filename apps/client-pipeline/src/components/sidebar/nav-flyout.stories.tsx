import type { Meta, StoryObj } from "@storybook/react-vite";
import { NavFlyout, SubmenuHeading } from "#components/sidebar/nav-flyout";
import { navGroups } from "#components/sidebar/nav-groups";
import { Button } from "#components/ui/button";
import { SidebarProvider } from "#components/ui/sidebar";

const page =
  navGroups.flatMap((group) => group.items).find((item) => item.section) ?? navGroups[0]!.items[0]!;

const meta = {
  component: NavFlyout,
  args: { page, pathname: "/", trigger: <Button variant="outline">{page.title}</Button> },
  decorators: [
    (Story) => (
      <SidebarProvider>
        <Story />
      </SidebarProvider>
    ),
  ],
} satisfies Meta<typeof NavFlyout>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A page's sections, shown beside the folded sidebar. */
export const Default: Story = {};

/** A heading in the flyout. */
export const Heading: Story = { render: () => <SubmenuHeading title="Groups" /> };
