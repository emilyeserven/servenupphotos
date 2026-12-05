import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { fn } from "storybook/test";
import { StyleButtons } from "#components/caption-templates/style-buttons";

/** The bold and italic buttons over a text box. */
function Styles() {
  const field = useRef<HTMLTextAreaElement>(null);
  return (
    <div className="flex flex-col gap-2">
      <StyleButtons field={field} text="Lanterns at dusk" onChange={fn()} />
      <textarea ref={field} defaultValue="Lanterns at dusk" className="rounded border p-2" />
    </div>
  );
}

const meta = { component: Styles } satisfies Meta<typeof Styles>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The style buttons. */
export const Default: Story = {};
