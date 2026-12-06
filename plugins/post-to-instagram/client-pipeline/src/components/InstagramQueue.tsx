import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ExternalLinkIcon, SendIcon, Trash2Icon } from "lucide-react";
import { useSaveQueuedLinks } from "#hooks/use-save-queued-links";
import {
  type InstagramPostStatus,
  type QueuedInstagramPost,
  deleteInstagramPost,
  instagramQueueQuery,
  publishInstagramPost,
} from "#queries/queue";
import { canPublish, shownTime } from "#utils/queue";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { PluginLink } from "@servenup/client-pipeline/src/components/plugin-link";
import { QueryResult } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { dateTimeText } from "@servenup/shared/utils/dates";

/** Each status as the queue shows it, with its badge's colors. */
const STATUS: Record<InstagramPostStatus, { label: string; className: string }> = {
  queued: { label: "Queued", className: "bg-muted text-foreground" },
  posting: { label: "Posting…", className: "bg-sky-600 text-white" },
  posted: { label: "Posted", className: "bg-emerald-600 text-white" },
  failed: { label: "Failed", className: "bg-destructive text-white" },
};

/**
 * The Instagram queue: every post waiting for its time, posting, posted or failed, soonest first,
 * each with its photo as cut for Instagram and buttons to post it now or take it off. Posts that
 * went up get their link put on the photo's Instagram post.
 */
export function InstagramQueue() {
  const queue = useQuery(instagramQueueQuery);
  useSaveQueuedLinks();
  return (
    <QueryResult query={queue} pendingLabel="Reading the Instagram queue…">
      {(posts) => (posts.length === 0 ? <NothingQueued /> : <QueuedPosts posts={posts} />)}
    </QueryResult>
  );
}

function QueuedPosts({ posts }: { posts: QueuedInstagramPost[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {posts.map((post) => (
        <QueuedPost key={post.id} post={post} />
      ))}
    </ul>
  );
}

function NothingQueued() {
  return (
    <EmptyNote className="rounded-md border border-dashed p-6 text-center">
      Nothing is queued. Queue photos from{" "}
      <PluginLink
        to="/instagram/planned"
        className="text-foreground underline underline-offset-4"
        fallback="Planned Posts"
      >
        Planned Posts
      </PluginLink>
      , and the backend posts each one at its time.
    </EmptyNote>
  );
}

/** One post in the queue. */
function QueuedPost({ post }: { post: QueuedInstagramPost }) {
  const status = STATUS[post.status];
  return (
    <li className="flex gap-3 rounded-md border p-3">
      <img
        src={post.image.url}
        alt={post.altText || post.photoName}
        className="bg-muted h-28 w-auto max-w-28 shrink-0 rounded object-contain"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/exif"
            search={{ edit: post.photoPath }}
            className="font-medium underline-offset-4 hover:underline"
          >
            {post.photoName}
          </Link>
          <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-medium", status.className)}>
            {status.label}
          </span>
        </div>
        <p className="text-muted-foreground">
          {dateTimeText(shownTime(post))} · {post.image.width}×{post.image.height}
        </p>
        <p className="line-clamp-2 whitespace-pre-line">{post.caption}</p>
        <ErrorNote error={post.error} />
        <QueuedPostActions post={post} />
      </div>
    </li>
  );
}

/** Reads the queue again after a change to it. */
function useRefreshQueue() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: instagramQueueQuery.queryKey });
}

/** The post's Post now and Remove requests, each reading the queue again once it's done. */
function usePostMutations(id: string) {
  const refresh = useRefreshQueue();
  const publish = useMutation({ mutationFn: () => publishInstagramPost(id), onSettled: refresh });
  const remove = useMutation({ mutationFn: () => deleteInstagramPost(id), onSettled: refresh });
  return { publish, remove };
}

/** The link once it's up, Post now or Try again, and Remove. */
function QueuedPostActions({ post }: { post: QueuedInstagramPost }) {
  const { publish, remove } = usePostMutations(post.id);
  const busy = [publish.isPending, remove.isPending, post.status === "posting"].some(Boolean);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap gap-2">
        <OpenOnInstagram post={post} />
        <PublishButton
          post={post}
          busy={busy}
          pending={publish.isPending}
          onClick={() => publish.mutate()}
        />
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => remove.mutate()}>
          <Trash2Icon />
          Remove
        </Button>
      </div>
      <ErrorNote error={publish.error} />
      <ErrorNote error={remove.error} />
    </div>
  );
}

interface PublishButtonProps {
  post: QueuedInstagramPost;
  /** Whether a change to the post is under way, so it can't be posted. */
  busy: boolean;
  /** Whether this button's own post is under way. */
  pending: boolean;
  onClick: () => void;
}

/** Post now for a waiting post, or Try again for a failed one; nothing once it's up. */
function PublishButton({ post, busy, pending, onClick }: PublishButtonProps) {
  if (!canPublish(post)) return null;
  return (
    <Button size="sm" disabled={busy} onClick={onClick}>
      {pending ? <Spinner /> : <SendIcon />}
      {post.status === "failed" ? "Try again" : "Post now"}
    </Button>
  );
}

/** A link to the post on Instagram, once it's up. */
function OpenOnInstagram({ post }: { post: QueuedInstagramPost }) {
  const permalink = post.published?.permalink;
  if (!permalink) return null;
  return (
    <Button asChild variant="outline" size="sm">
      <a href={permalink} target="_blank" rel="noreferrer">
        <ExternalLinkIcon />
        Open on Instagram
      </a>
    </Button>
  );
}
