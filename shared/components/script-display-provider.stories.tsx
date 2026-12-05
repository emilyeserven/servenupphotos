import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScriptDisplayProvider, useScriptDisplay } from "#components/script-display-provider";

/** Shows the Script Display the provider gives, with buttons to change it. */
function ScriptDisplayDemo() {
  const { script, setScript } = useScriptDisplay();
  return (
    <div className="flex flex-col gap-2 text-sm">
      <p>Script Display: {script}</p>
      <div className="flex gap-2">
        {(["english", "romanized", "phonetic", "native"] as const).map((next) => (
          <button
            key={next}
            type="button"
            className="rounded border px-2"
            onClick={() => setScript(next)}
          >
            {next}
          </button>
        ))}
      </div>
    </div>
  );
}

const meta = {
  component: ScriptDisplayProvider,
  args: { children: <ScriptDisplayDemo /> },
} satisfies Meta<typeof ScriptDisplayProvider>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The provider with a reader that changes the script. */
export const Default: Story = {};
