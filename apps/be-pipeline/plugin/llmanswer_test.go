package plugin

import (
	"strings"
	"testing"
)

func TestParseLLMAnswer(t *testing.T) {
	var answer struct {
		Photos map[string][]string `json:"photos"`
	}
	text := "Here you go:\n```json\n{ “photos”: { “IMG_1.json”: [“street”] } }\n```"
	if err := ParseLLMAnswer(text, &answer); err != nil || answer.Photos["IMG_1.json"][0] != "street" {
		t.Errorf("ParseLLMAnswer() = %v, %+v, want the photo's genre read through the code block and curly quotes", err, answer)
	}
	if err := ParseLLMAnswer("no json here", &answer); err == nil || err.Error() != UnreadableAnswer {
		t.Errorf("ParseLLMAnswer(no JSON) = %v, want UnreadableAnswer", err)
	}
	if err := ParseLLMAnswer(`{"photos": 3}`, &answer); err == nil || !strings.Contains(err.Error(), "isn't the JSON") {
		t.Errorf("ParseLLMAnswer(wrong shape) = %v, want it to say so", err)
	}
}

func TestSameName(t *testing.T) {
	if !SameName(` "IMG_1.JSON" `, "img_1") || SameName("img_1", "img_2") {
		t.Error("SameName should match names ignoring quotes, case and a .json ending")
	}
}
