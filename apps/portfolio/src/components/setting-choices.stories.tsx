import type { Meta, StoryObj } from "@storybook/react-vite";
import { Moon, Sun, SunMoon } from "lucide-react";
import { fn } from "storybook/test";
import { SettingChoices } from "#components/setting-choices";

const meta = {
  component: SettingChoices<string>,
  args: {
    label: "Theme",
    options: [
      { value: "light", label: "Light", Icon: Sun },
      { value: "dark", label: "Dark", Icon: Moon },
      { value: "system", label: "System", Icon: SunMoon },
    ],
    value: "system",
    onChange: fn(),
  },
} satisfies Meta<typeof SettingChoices<string>>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Three choices with icons, the last picked. */
export const Default: Story = {};
