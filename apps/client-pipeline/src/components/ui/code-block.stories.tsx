import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "#components/ui/code-block";

const lines = ["{", '  "title": "Torii gates",', '  "city": "Kyoto"', "}"];

const meta = { component: CodeBlock } satisfies Meta<typeof CodeBlock>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A block of JSON with its title, copy button and footer. */
export const Default: Story = {
  render: () => (
    <CodeBlock className="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>DSCF4800.json</CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={lines.join("\n")} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent>
        {lines.map((line, i) => (
          <CodeBlockLine key={i}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
      <CodeBlockFooter>4 lines</CodeBlockFooter>
    </CodeBlock>
  ),
};

/** The block for an error. */
export const Destructive: Story = {
  render: () => (
    <CodeBlock variant="destructive" className="max-w-lg">
      <CodeBlockHeader>
        <CodeBlockTitle>GitHub error</CodeBlockTitle>
      </CodeBlockHeader>
      <CodeBlockContent>
        <CodeBlockLine>{'{ "message": "Not Found" }'}</CodeBlockLine>
      </CodeBlockContent>
    </CodeBlock>
  ),
};
