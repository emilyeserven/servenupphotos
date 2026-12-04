package plugin

import (
	"encoding/json"
	"net/http"
)

// WriteJSON answers with status and body as JSON.
func WriteJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

// WriteError answers with status and {"message": message}, the shape the
// pipeline shows as an error.
func WriteError(w http.ResponseWriter, status int, message string) {
	WriteJSON(w, status, map[string]string{"message": message})
}

// ReadJSON decodes the request's JSON body, up to limit bytes and with no
// fields out doesn't have, into out. When it can't, it answers 400 saying
// why and returns false.
func ReadJSON(w http.ResponseWriter, r *http.Request, out any, limit int64) bool {
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, limit))
	dec.DisallowUnknownFields()
	if err := dec.Decode(out); err != nil {
		WriteError(w, http.StatusBadRequest, "Couldn't read what was sent with the request ("+err.Error()+"). Reload the page and try again.")
		return false
	}
	return true
}
