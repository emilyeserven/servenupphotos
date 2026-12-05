import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
  OptionCheckbox,
  OptionChoices,
  OptionGroup,
  ViewOptionsButton,
} from "#components/view-options-button";

const meta = {
  component: ViewOptionsButton,
  args: {
    onReset: fn(),
    choices: (
      <OptionChoices
        label="Size"
        choices={[
          ["small", "Small"],
          ["medium", "Medium"],
          ["large", "Large"],
        ]}
        value="medium"
        onChange={fn()}
      />
    ),
    checks: (
      <OptionGroup label="Show">
        <OptionCheckbox label="Captions" checked onChange={fn()} />
        <OptionCheckbox label="Places" checked={false} onChange={fn()} />
      </OptionGroup>
    ),
  },
} satisfies Meta<typeof ViewOptionsButton>;

export default meta;

type Story = StoryObj<typeof meta>;

/** The eye button with a choice and a group of checkboxes. */
export const Default: Story = {};

/** Only the eye, as the Map's controls show it. */
export const IconOnly: Story = { args: { iconOnly: true } };
