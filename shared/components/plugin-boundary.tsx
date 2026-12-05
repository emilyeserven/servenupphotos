import { Component, type ReactNode } from "react";

/**
 * Keeps a plugin's broken component, in a slot or on its Settings page, from taking the host page
 * down with it: it shows nothing. Both the pipeline's and the portfolio's `<Slot>` draw each
 * plugin's component inside one.
 */
export class PluginBoundary extends Component<
  { plugin: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`The ${this.props.plugin} plugin failed to draw.`, error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
