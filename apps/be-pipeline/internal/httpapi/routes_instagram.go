package httpapi

import (
	"net/http"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/storage"
)

// registerInstagramRoutes adds the Instagram queue's routes: the posts
// waiting for their time, queuing one (which cuts its photo for Instagram),
// taking one off, and posting one now; and the Instagram token in Settings.
func registerInstagramRoutes(mux *http.ServeMux, d routeDeps) {
	mux.HandleFunc("GET /instagram/queue", handleInstagramQueue(d.instagram.Queue))
	mux.HandleFunc("PUT /instagram/queue/{id}", handleQueueInstagramPost(d.store, d.instagram.Queue, storage.InstagramImage))
	mux.HandleFunc("DELETE /instagram/queue/{id}", handleDeleteInstagramPost(d.instagram.Queue))
	mux.HandleFunc("POST /instagram/queue/{id}/publish", handlePublishInstagramPost(d.instagram))
	mux.HandleFunc("PUT /settings/instagram", handleUpdateSettings(d.store.UpdateInstagram))
	mux.HandleFunc("POST /settings/instagram/test", handleTestSettings(d.store.ResolveInstagram, checkInstagram(d.instagram.API)))
}
