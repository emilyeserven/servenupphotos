import type { Meta, StoryObj } from "@storybook/react-vite";
import { SECTIONS } from "#components/settings/sections";

/** Every Settings section's title and description. */
function Sections() {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {SECTIONS.map((section) => (
        <li key={section.section}>
          <strong>{section.title}</strong>: {section.description}
        </li>
      ))}
    </ul>
  );
}

const meta = { component: Sections } satisfies Meta<typeof Sections>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The Settings sections. */
export const Default: Story = {};
