package genres

import (
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

func TestKindIsInTheScriptsList(t *testing.T) {
	plugintest.CheckKindListed(t, ID, Kind)
}
