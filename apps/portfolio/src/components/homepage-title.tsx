import { FROSTED } from "#components/backdrop-caption";
import type { Logo } from "@servenup/shared/utils/appearance";
import { cn } from "@servenup/shared/utils/utils";

/**
 * The homepage's title on frosted glass: the site's name in big letters, or its logo in the
 * name's place, with the name as the logo's alt text so the page's heading still says it.
 */
export function HomepageTitle({ name, logo }: { name: string; logo?: Logo }) {
  return (
    <h1
      className={cn(
        FROSTED,
        "inline-block rounded-xl px-5 py-3 text-4xl font-semibold tracking-tight text-balance sm:px-8 sm:py-4 sm:text-6xl",
      )}
    >
      {logo ? (
        <img
          src={logo.url}
          alt={name}
          width={logo.width}
          height={logo.height}
          className="h-16 w-auto max-w-full object-contain sm:h-24"
        />
      ) : (
        name
      )}
    </h1>
  );
}
