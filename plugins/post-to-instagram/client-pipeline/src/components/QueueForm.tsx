import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { SendIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { CropPicker } from "#components/CropPicker";
import {
  type InstagramCrop,
  type QueuedInstagramPost,
  instagramQueueQuery,
  queueInstagramPost,
} from "#queries/queue";
import { postToInstagramSettingsQuery } from "#queries/settings";
import {
  type QueueBlocker,
  type QueueSource,
  defaultCrop,
  postAt,
  queueBlocker,
  queueId,
  queueSource,
} from "#utils/queue";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { Textarea } from "@servenup/client-pipeline/src/components/ui/textarea";
import type { PlannedPhoto } from "@servenup/client-pipeline/src/utils/instagram-planned";
import { dateTimeText, shortDate } from "@servenup/shared/utils/dates";

/** What to do before a photo can be queued, by what stops it. */
const BLOCKERS: Record<QueueBlocker, ReactNode> = {
  token: (
    <>
      Save an Instagram token in{" "}
      <Link to="/settings" className="text-foreground underline underline-offset-4">
        Settings
      </Link>{" "}
      (Post Directly to Instagram) to post from here.
    </>
  ),
  day: "Give this photo a day on the Instagram calendar to queue it.",
  original: "This photo has no original JPEG in R2, so it can't be queued.",
};

interface QueueFormProps {
  planned: PlannedPhoto;
  /** The caption to post, with its hashtags. */
  caption: string;
  /** Called once the post is queued, to mark the photo's Instagram post Scheduled. */
  onQueued: () => void;
}

/**
 * Queues the planned photo to post on Instagram on its day at a picked time: the photo is cut to a
 * shape Instagram takes, and the backend posts it when the time comes.
 */
export function QueueForm({ planned, caption, onQueued }: QueueFormProps) {
  const tokenSet = Boolean(useQuery(postToInstagramSettingsQuery).data?.token.set);
  const source = queueSource(planned.file.data);
  const blocker = queueBlocker(tokenSet, planned.day, source);
  if (blocker || !source) {
    return (
      <p className="text-muted-foreground rounded-md border border-dashed p-3 text-sm">
        {BLOCKERS[blocker ?? "original"]}
      </p>
    );
  }
  return <QueueFields planned={planned} caption={caption} source={source} onQueued={onQueued} />;
}

interface QueueFieldsProps extends QueueFormProps {
  source: QueueSource;
}

/** The crop, time and alt text of a post to queue, and the button that queues it. */
function QueueFields({ planned, caption, source, onQueued }: QueueFieldsProps) {
  const id = queueId(planned.file.path, planned.day);
  const queued = useQuery(instagramQueueQuery).data?.find((post) => post.id === id);
  const [crop, setCrop] = useState<InstagramCrop>(() => queued?.crop ?? defaultCrop);
  const [time, setTime] = useState("09:00");
  const [altText, setAltText] = useState(() => queued?.altText ?? source.altText);
  const queue = useQueueMutation(id, onQueued);
  const send = () =>
    queue.mutate({
      photoPath: planned.file.path,
      photoName: planned.file.name,
      originalKey: source.originalKey,
      day: planned.day,
      at: postAt(planned.day, time),
      caption,
      altText,
      crop,
    });
  return (
    <section className="flex flex-col gap-3 rounded-md border p-3">
      <SectionTitle>Post on Instagram</SectionTitle>
      <QueuedNote queued={queued} />
      <CropPicker {...source} crop={crop} onChange={setCrop} />
      <label className="flex flex-col gap-1 text-sm">
        Time on {shortDate(planned.day)}
        <Input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Alt text
        <Textarea value={altText} onChange={(event) => setAltText(event.target.value)} rows={2} />
      </label>
      <ErrorNote error={queue.error} />
      <QueueButton pending={queue.isPending} onClick={send} />
    </section>
  );
}

/** Queues the post, with a spinner while it's cut and saved. */
function QueueButton({ pending, onClick }: { pending: boolean; onClick: () => void }) {
  return (
    <Button size="lg" className="h-10 text-sm" disabled={pending} onClick={onClick}>
      {pending ? <Spinner /> : <SendIcon />}
      Queue for Instagram and go to the next
    </Button>
  );
}

/** Queues the post under id, then reads the queue again and calls onQueued. */
function useQueueMutation(id: string, onQueued: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Parameters<typeof queueInstagramPost>[1]) => queueInstagramPost(id, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: instagramQueueQuery.queryKey });
      onQueued();
    },
  });
}

/** Says when the photo is already queued for. */
function QueuedNote({ queued }: { queued: QueuedInstagramPost | undefined }) {
  if (!queued) return null;
  return (
    <p className="text-muted-foreground text-sm">
      Queued for {dateTimeText(queued.at)}. Queuing again replaces it.
    </p>
  );
}
