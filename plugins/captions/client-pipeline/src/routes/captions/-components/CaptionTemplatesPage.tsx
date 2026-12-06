import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { TemplateEditor } from "#routes/captions/-components/TemplateEditor";
import { GitHubGate } from "@servenup/client-pipeline/src/components/organize-page";
import { Page } from "@servenup/client-pipeline/src/components/page";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { captionTemplates } from "@servenup/client-pipeline/src/queries/captions";
import type { CombinedData } from "@servenup/client-pipeline/src/queries/photos";
import { useCombinedData } from "@servenup/client-pipeline/src/stores/combined-data";
import { platformLabel } from "@servenup/client-pipeline/src/utils/social-posts";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { type CaptionTemplate } from "@servenup/shared/utils/caption-place-form";

/** The Caption Templates page: the captions the Photo page's Generate writes for a social media post. */
export function CaptionTemplatesPage() {
  return (
    <Page
      wide
      title="Caption Templates"
      description="Captions for social media posts and the Photo Book, with placeholders for the photo's fields, such as {title} or {camera}. Generate on the Photo page fills one in for a post, and the Photo Book fills its captions in with one. Each template is one JSON file, combined into CAPTIONS.json."
    >
      <GitHubGate>{() => <Templates />}</GitHubGate>
    </Page>
  );
}

function Templates() {
  const combined = useCombinedData();
  return (
    <QueryResult query={combined} pendingLabel="Reading the caption templates…">
      {(data) => <TemplateChooser data={data} />}
    </QueryResult>
  );
}

/** The chosen template's ID, or "" for a new one. */
const NEW_TEMPLATE = "";

/** The templates listed on the left, and the chosen one, or a new one, edited on the right. */
function TemplateChooser({ data }: { data: CombinedData }) {
  const templates = captionTemplates(data);
  const [chosen, setChosen] = useState<string>(() => templates[0]?.id ?? NEW_TEMPLATE);
  const template = templates.find((t) => t.id === chosen);
  return (
    <div className="grid items-start gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">
      <TemplateList templates={templates} chosen={template?.id} onChoose={setChosen} />
      <TemplateEditor
        key={template?.id ?? NEW_TEMPLATE}
        template={template}
        data={data}
        onSaved={setChosen}
      />
    </div>
  );
}

interface TemplateListProps {
  templates: CaptionTemplate[];
  chosen?: string;
  onChoose: (id: string) => void;
}

function TemplateList({ templates, chosen, onChoose }: TemplateListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Templates</CardTitle>
        <CardDescription>With the platform each is for.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {templates.length === 0 && <EmptyNote>No templates yet.</EmptyNote>}
        {templates.map((template) => (
          <button
            key={template.id}
            type="button"
            onClick={() => onChoose(template.id)}
            aria-current={template.id === chosen}
            className={cn(
              "hover:bg-muted flex items-baseline justify-between gap-3 rounded-md px-2 py-1.5 text-left text-sm",
              template.id === chosen && "bg-muted font-medium",
            )}
          >
            <span className="min-w-0 truncate">{template.name}</span>
            <span className="text-muted-foreground shrink-0 text-xs">
              {template.platform ? platformLabel(template.platform) : "Any"}
            </span>
          </button>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="mt-2 self-start"
          disabled={chosen === undefined}
          onClick={() => onChoose(NEW_TEMPLATE)}
        >
          <PlusIcon aria-hidden />
          New template
        </Button>
      </CardContent>
    </Card>
  );
}
