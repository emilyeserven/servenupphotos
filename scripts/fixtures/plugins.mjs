// Sample answers for the routes in routes_plugins.go: the plugins compiled into the backend and
// their switches. No plugin exists yet, so the list is empty; a plugin's own routes get their
// fixtures from the plugin.

/** The sample answers for the plugins routes, keyed "METHOD /api/path". */
export function pluginsFixtures() {
  return {
    "GET /api/plugins": { plugins: [] },
    "PUT /api/plugins/demo": ({ body }) => ({
      id: "demo",
      name: "Demo",
      description: "A plugin that only exists in screenshots.",
      enabled: Boolean(body?.enabled),
    }),
  };
}
