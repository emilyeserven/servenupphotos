import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ComboboxList } from "#components/ui/combobox-list";

const shown = [
  { value: "japan", label: "Japan", detail: "120 photos" },
  { value: "kyoto", label: "Kyoto" },
];

const meta = {
  component: ComboboxList,
  args: {
    open: true,
    listId: "story-list",
    shown,
    activeIndex: 0,
    optionId: (index) => `story-option-${index}`,
    isSelected: (option) => option.value === "kyoto",
    onActive: fn(),
    onChoose: fn(),
    emptyText: "Nothing matches.",
    children: <input className="rounded-md border px-2 py-1 text-sm" placeholder="Search" />,
  },
} satisfies Meta<typeof ComboboxList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The open list under a combobox's input, with the second choice picked. */
export const Default: Story = {};

/** The list when nothing matches. */
export const Empty: Story = { args: { shown: [] } };
