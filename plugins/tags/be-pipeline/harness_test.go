package tags

import (
	"encoding/json"
	"strings"
	"testing"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin"
	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/plugin/plugintest"
)

// photosDir is where the test photos' files are.
const photosDir = "data/photos/"

// fixture is a server with stand-ins for the host's services.
type fixture struct {
	s      *server
	data   *plugintest.Data
	groups *plugintest.PhotoGroups
}

// newFixture is a fixture whose tag files are tags, JSON, and whose photo
// files are photos, by name, each JSON as the pages get it (with its "tags"
// in the tag files' order); one that isn't JSON can't be read. The genre
// street and the metadata group Wide angle take their names too.
func newFixture(t *testing.T, tags []string, photos map[string]string) fixture {
	t.Helper()
	data := &plugintest.Data{Taken: map[string]string{
		"street": "a genre has that name", "wide angle": "a metadata group has that name", "wide-angle": "a metadata group has that name",
	}}
	for _, raw := range tags {
		var tag struct{ ID, Name string }
		if err := json.Unmarshal([]byte(raw), &tag); err != nil {
			t.Fatal(err)
		}
		data.Files = append(data.Files, json.RawMessage(raw))
		data.Taken[tag.ID], data.Taken[strings.ToLower(tag.Name)] = "a tag has that name", "a tag has that name"
	}
	scan := plugin.PhotoScan{Branch: "photo-data", PullRequest: &plugin.PullRequest{Number: 1, URL: "https://github.com/o/r/pull/1"}}
	for _, name := range sortedKeys(photos) {
		f := plugin.PhotoFile{Path: photosDir + name + ".json", Name: name}
		if json.Valid([]byte(photos[name])) {
			f.Data = json.RawMessage(photos[name])
		} else {
			f.Error = "The file isn't valid JSON."
		}
		scan.Files = append(scan.Files, f)
	}
	groups := &plugintest.PhotoGroups{Photos: scan, Saved: plugin.GroupsSaved{Saved: plugin.Saved{Changes: []plugin.Change{{Path: "x"}}}, Files: 1, Photos: 1}}
	return fixture{s: &server{data: data, groups: groups}, data: data, groups: groups}
}

// lastSave is the save the fixture's server made last, failing when there's
// none.
func (f fixture) lastSave(t *testing.T) plugin.GroupSave {
	t.Helper()
	if len(f.groups.Saves) == 0 {
		t.Fatal("nothing was saved")
	}
	return f.groups.Saves[len(f.groups.Saves)-1]
}

// pruneTags is the tags temple, shrine (under temple), torii (under shrine),
// lanterns, lamps and chochin (under lanterns).
var pruneTags = []string{
	`{"id":"temple","name":"temple","description":""}`,
	`{"id":"shrine","name":"shrine","description":"","parent":"temple"}`,
	`{"id":"torii","name":"torii","description":"","parent":"shrine"}`,
	`{"id":"lanterns","name":"lanterns","description":""}`,
	`{"id":"lamps","name":"lamps","description":""}`,
	`{"id":"chochin","name":"chochin","description":"","parent":"lanterns"}`,
}

// prunePhotos is photos a to c, with their tags.
var prunePhotos = map[string]string{
	"a": `{"id":101,"tags":["lamps","lanterns","shrine"]}`,
	"b": `{"id":102,"tags":["torii"]}`,
	"c": `{"id":103,"tags":["lanterns"]}`,
}

// memberOf is the IDs save gives the photo at path, or nil when it doesn't
// move it.
func memberOf(save plugin.GroupSave, path string) []string {
	for _, m := range save.Members {
		if m.Path == path {
			return m.IDs
		}
	}
	return nil
}
