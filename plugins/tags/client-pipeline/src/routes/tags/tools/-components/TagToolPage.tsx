import { tagTools } from "#utils/tag-tools";
import { LlmPage } from "@servenup/client-pipeline/src/components/llm-gate";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { WithGitHub } from "@servenup/client-pipeline/src/components/update-data/sections-layout";

/** One tag tool's page, such as Bulk tagging: its card under its title, once GitHub is set up, and only a note while the LLM features are off for a tool that asks an LLM. */
export function TagToolPage({ slug }: { slug: string }) {
  const tool = tagTools.find((t) => t.slug === slug);
  if (!tool) {
    return (
      <p className="text-muted-foreground p-6 text-sm">There's no tag tool called “{slug}”.</p>
    );
  }
  return (
    <Page title={tool.title} description={tool.description}>
      {tool.llm ? (
        <LlmPage>
          <WithGitHub render={tool.render} />
        </LlmPage>
      ) : (
        <WithGitHub render={tool.render} />
      )}
    </Page>
  );
}
