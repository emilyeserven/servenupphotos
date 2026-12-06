import { createFileRoute, Link } from "@tanstack/react-router";
import { PaletteIcon } from "lucide-react";
import { LlmPage } from "#components/llm-gate";
import { Page } from "#components/page";
import { Card, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import type { FileRoutesByTo } from "#routeTree.gen";

export const Route = createFileRoute("/prompts/")({ component: PromptsRoute });

/** One page under Prompts, as its card shows it. */
interface PromptPage {
  title: string;
  url: keyof FileRoutesByTo;
  icon: typeof PaletteIcon;
  /** One sentence on what the prompt asks an LLM. */
  description: string;
}

/** The pages under Prompts, in the sidebar's order. */
const PROMPT_PAGES: PromptPage[] = [
  {
    title: "Describe my style",
    url: "/prompts/describe-style",
    icon: PaletteIcon,
    description: "Asks an LLM to describe your photography style from links to your photos.",
  },
];

/** Prompts: the pages that copy a prompt about your photos as a whole, each as a card linking to it. */
function PromptsRoute() {
  return (
    <Page title="Prompts" description="Prompts to copy into an LLM about your photos as a whole.">
      <LlmPage>
        <PromptCards />
      </LlmPage>
    </Page>
  );
}

/** A card linking to each page under Prompts. */
function PromptCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {PROMPT_PAGES.map(({ title, url, icon: Icon, description }) => (
        <Link
          key={url}
          to={url}
          className="rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Card className="h-full transition-colors hover:bg-muted/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icon className="size-4" aria-hidden />
                {title}
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      ))}
    </div>
  );
}
