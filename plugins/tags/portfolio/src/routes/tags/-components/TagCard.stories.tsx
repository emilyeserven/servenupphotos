import type { Meta, StoryObj } from "@storybook/react-vite";
import { ParentTagSection, TagCard } from "#routes/tags/-components/TagCard";
import { tagSections } from "#routes/tags/-utils/tag-list";

const sections = tagSections();

const meta = { component: TagCard, args: { entry: sections[0]!.parent } } satisfies Meta<
  typeof TagCard
>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A tag's card with its preview photos. */
export const Default: Story = {};

/** The wide card a spotlighted tag gets. */
export const Wide: Story = { args: { wide: true } };

/** A parent tag with its sub-tags' cards. */
export const Section: Story = { render: () => <ParentTagSection section={sections[0]!} /> };
