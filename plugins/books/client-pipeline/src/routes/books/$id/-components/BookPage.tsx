import { PageBody } from "#routes/books/$id/-components/PageBody";
import { PageGuidesOverlay } from "#routes/books/$id/-components/PrintGuidesToggle";
import { type BookPageProps } from "#routes/books/$id/-utils/page-types";
import { cn } from "@servenup/client-pipeline/src/utils/utils";
import { pageName } from "@servenup/shared/components/photo-book/page-parts";
import { PageSheet } from "@servenup/shared/components/photo-book/page-sheet";

/**
 * One page of the book: its controls above it, and the page itself in its layout, styled like the
 * printed books, in the shape the book's size gives it.
 */
export function BookPage(props: BookPageProps & { className?: string }) {
  const { page, aspect, controls, className, guides } = props;
  const side = props.side ?? props.sides.get(page.id) ?? "right";
  return (
    <section
      aria-label={pageName(page)}
      data-page-id={page.id}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      {controls}
      <PageSheet aspect={aspect}>
        <PageBody {...props} />
        {guides && <PageGuidesOverlay guides={guides} side={side} />}
      </PageSheet>
    </section>
  );
}
