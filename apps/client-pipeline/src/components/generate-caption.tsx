import { WandSparklesIcon } from "lucide-react";
import { useState } from "react";
import { PluginLink } from "#components/plugin-link";
import { Button } from "#components/ui/button";
import { useCaptionTemplates } from "#hooks/use-caption-templates";
import { usePluginPageOn } from "#hooks/use-plugin-page-on";
import { useCombinedData } from "#stores/combined-data";
import { askFirst } from "#stores/confirm";
import { parseHashtags, type SocialPostDraft } from "#utils/social-posts";
import { defaultCaptionTemplate } from "@servenup/shared/utils/caption-place-form";
import { fillTemplate } from "@servenup/shared/utils/caption-place-form";
import { plainCaption } from "@servenup/shared/utils/caption-styles";
import { captionLists, captionValues } from "@servenup/shared/utils/caption-template";

interface GenerateCaptionProps {
  post: SocialPostDraft;
  /** The photo's JSON as it's being edited, which the caption is made from. */
  photo: Record<string, unknown>;
  disabled: boolean;
  onGenerate: (caption: string) => void;
}

/**
 * A caption template to pick and a Generate button that writes the caption it makes from the
 * photo's data, asking first when the caption already has text; a link to the Caption Templates
 * page when there are none.
 */
export function GenerateCaption({ post, photo, disabled, onGenerate }: GenerateCaptionProps) {
  const { data } = useCombinedData();
  const templates = useCaptionTemplates();
  const [picked, setPicked] = useState<string | null>(null);
  const template =
    templates.find((t) => t.id === picked) ?? defaultCaptionTemplate(templates, post.platform);
  if (!template) return <NoTemplates />;
  const generate = async () => {
    const values = captionValues(photo, captionLists(data), parseHashtags(post.hashtags));
    const caption = plainCaption(fillTemplate(template, values));
    const ask = { question: "Replace the caption with the generated one?", action: "Replace" };
    if (post.caption.trim() && !(await askFirst(ask))) return;
    onGenerate(caption);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label="Caption template"
        value={template.id}
        disabled={disabled}
        onChange={(event) => setPicked(event.target.value)}
        className="border-input dark:bg-input/30 h-8 min-w-0 flex-1 rounded-md border bg-transparent px-2 text-sm shadow-xs"
      >
        {templates.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => void generate()}>
        <WandSparklesIcon />
        Generate
      </Button>
    </div>
  );
}

/**
 * A note linking to the Caption Templates page, for when there are no templates yet; nothing while
 * the Caption Templates plugin is off, since there's nothing to set up.
 */
export function NoTemplates() {
  const on = usePluginPageOn("/captions");
  if (!on) return null;
  return (
    <p className="text-muted-foreground text-xs">
      Set up a{" "}
      <PluginLink
        to="/captions"
        className="underline underline-offset-4"
        fallback="caption template"
      >
        caption template
      </PluginLink>{" "}
      to generate captions from the photo&apos;s data.
    </p>
  );
}
