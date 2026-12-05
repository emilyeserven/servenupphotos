import { Link } from "@tanstack/react-router";

/** On the Photo page's Lens and overrides card: where the camera and lens overrides are set. */
export function OverridesSource() {
  return (
    <>
      <Link to="/camera-overrides" className="text-foreground underline underline-offset-4">
        Camera Overrides
      </Link>{" "}
      sets them for each camera and lens.
    </>
  );
}
