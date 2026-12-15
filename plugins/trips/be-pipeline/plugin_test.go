package trips

import (
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// TestKindsAreInTheScriptsList checks that scripts/data-kinds.json lists both of the plugin's
// kinds, the Trips and the trip lines, which the "Combine photo data" workflow and
// `pnpm photos:local` read.
func TestKindsAreInTheScriptsList(t *testing.T) {
	plugintest.CheckKindsListed(t, ID, TripsKind, LinesKind)
}
