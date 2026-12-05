import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThemeProvider, useTheme } from "#components/theme-provider";

/** Shows the theme the provider gives, with buttons to change it. */
function ThemeDemo() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="flex items-center gap-2 text-sm">
      Theme: {theme}
      {(["light", "dark", "system"] as const).map((next) => (
        <button
          key={next}
          type="button"
          className="rounded border px-2"
          onClick={() => setTheme(next)}
        >
          {next}
        </button>
      ))}
    </div>
  );
}

const meta = { component: ThemeProvider, args: { children: <ThemeDemo /> } } satisfies Meta<
  typeof ThemeProvider
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The provider with a reader that changes the theme. */
export const Default: Story = {};
