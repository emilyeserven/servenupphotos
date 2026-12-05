import type { LucideIcon } from "lucide-react";
import { SiteHomeLink } from "#components/site-home-link";
import { Card, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import { getPortfolioView, type PortfolioView } from "#utils/portfolio-views";

/** What a view's placeholder card shows: its name, what it shows and its icon. */
interface PlaceholderView {
  label: string;
  description: string;
  icon: LucideIcon;
}

/** The card a view shows instead of its photos while no photo has resized versions to show. */
export function ViewPlaceholder({ to }: { to: PortfolioView["to"] }) {
  return <ViewPlaceholderCard view={getPortfolioView(to)} />;
}

/**
 * The placeholder card for any view, by its name, description and icon, such as a plugin's page
 * that isn't in the portfolio's own list of views.
 */
export function ViewPlaceholderCard({ view }: { view: PlaceholderView }) {
  const { label, description, icon: Icon } = view;
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="items-center gap-3">
          <SiteHomeLink className="mx-auto" />
          <Icon className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <CardTitle className="text-3xl tracking-tight">{label}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
