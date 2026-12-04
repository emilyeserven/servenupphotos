import { ExternalLink } from "@servenup/client-pipeline/src/components/settings/token-help";

/**
 * Where an Instagram token comes from, for a business or creator account the token's owner runs,
 * which needs no App Review: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/
 */
export function InstagramTokenHelp() {
  return (
    <div className="text-muted-foreground flex flex-col gap-1 text-sm">
      <p>
        In the Meta App Dashboard, make a <strong>Business</strong> app, add the{" "}
        <strong>Instagram</strong> product and open <strong>API setup with Instagram login</strong>.
        Add your Instagram account there and press <strong>Generate token</strong>. Your own account
        needs no App Review. The token lasts 60 days, and the backend refreshes it each week.
      </p>
      <ExternalLink href="https://developers.facebook.com/apps/">
        Open the Meta App Dashboard
      </ExternalLink>
    </div>
  );
}
