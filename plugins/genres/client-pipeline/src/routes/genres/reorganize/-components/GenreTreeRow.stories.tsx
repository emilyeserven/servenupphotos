import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { GenreTreeRow } from "#routes/genres/reorganize/-components/GenreTreeRow";

const draft = [
  { id: "street", name: "Street", parent: "" },
  { id: "night-street", name: "Night street", parent: "street" },
  { id: "landscape", name: "Landscape", parent: "" },
];

const meta = {
  component: GenreTreeRow,
  decorators: [
    (Story) => (
      <table>
        <tbody>
          <Story />
        </tbody>
      </table>
    ),
  ],
  args: { entry: draft[1]!, depth: 1, draft, count: 18, disabled: false, onChange: fn() },
} satisfies Meta<typeof GenreTreeRow>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A genre under another. */
export const Default: Story = {};

/** A top-level genre. */
export const TopLevel: Story = { args: { entry: draft[0]!, depth: 0 } };
