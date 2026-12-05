import { useQuery } from "@tanstack/react-query";
import { CheckIcon, FileTextIcon, MessageSquareIcon } from "lucide-react";
import { useState } from "react";
import { hermesSkillQuery } from "#queries/hermes";
import { skillMessage } from "#utils/skill-message";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@servenup/client-pipeline/src/components/ui/code-block";

/**
 * The pipeline's skill for Hermes, to copy into Hermes: as the SKILL.md file, or as a chat message
 * asking Hermes to save it, which works for any profile or Bot without touching its folders.
 */
export function SkillCard() {
  const skill = useQuery(hermesSkillQuery);
  return (
    <Card>
      <CardHeader>
        <CardTitle>The pipeline&apos;s skill</CardTitle>
        <CardDescription>
          <SkillHelp />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <QueryResult query={skill} pendingLabel="Reading the skill…">
          {({ name, content }) => <SkillFile name={name} content={content} />}
        </QueryResult>
      </CardContent>
    </Card>
  );
}

/** The two ways to give Hermes the skill. */
function SkillHelp() {
  return (
    <>
      What every pipeline prompt needs, which Hermes loads only when a prompt calls for it.{" "}
      <strong>Copy as message</strong> and paste it into a chat with the profile or Bot that answers
      the prompts, and Hermes saves it as a skill. Or <strong>Copy</strong> the file and save it as{" "}
      <code>~/.hermes/skills/servenup-pipeline/SKILL.md</code> (
      <code>~/.hermes/profiles/&lt;name&gt;/skills/…</code> for another profile).
    </>
  );
}

/** Copies the message asking Hermes to save the skill, saying Copied for a moment after. */
function CopyMessageButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <Button type="button" variant="ghost" size="sm" onClick={copy}>
      {copied ? <CheckIcon /> : <MessageSquareIcon />}
      {copied ? "Copied" : "Copy as message"}
    </Button>
  );
}

/** SKILL.md, with Copy as message and Copy. */
function SkillFile({ name, content }: { name: string; content: string }) {
  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockTitle>
          <FileTextIcon />
          {name}/SKILL.md
        </CodeBlockTitle>
        <CodeBlockActions>
          <CopyMessageButton text={skillMessage(name, content)} />
          <CodeBlockCopyButton value={content} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent wrap className="max-h-80">
        {content.split("\n").map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
