import { Link } from "@tanstack/react-router";
import { FROSTED } from "#components/backdrop-caption";
import type { MenuView } from "#utils/portfolio-views";
import { rememberedViewOptions } from "#utils/view-options";
import { cn } from "@servenup/shared/utils/utils";

/**
 * The homepage's tiles: one small frosted tile for each view, with its icon and name, opening the
 * view with its settings as it was last left. `className` lines the row up (`justify-center`).
 */
export function HomepageTiles({ views, className }: { views: MenuView[]; className?: string }) {
  if (views.length === 0) return null;
  return (
    <nav aria-label="Ways to explore">
      <ul className={cn("flex flex-wrap gap-2 sm:gap-3", className)}>
        {views.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              search={() => rememberedViewOptions(to)}
              className={cn(
                FROSTED,
                "flex w-20 flex-col items-center gap-1.5 rounded-lg px-2 py-3 text-center transition-colors outline-none hover:border-white/50 hover:bg-white/30 focus-visible:ring-[3px] focus-visible:ring-white/60 sm:w-28",
              )}
            >
              <Icon className="size-6" aria-hidden />
              <span className="text-sm font-medium">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
