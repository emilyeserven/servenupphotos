// Package posttoinstagram is the Post Directly to Instagram plugin. It posts photos to Instagram with the Instagram API with
// Instagram Login, and keeps the queue of posts waiting for their time.
//
// Instagram's API can only post right away: it has no "post at" time. So the
// queue is the pipeline's own, and the backend checks it every minute and
// posts whatever is due (see Run).
//
// > Frontend analogy: the queue is a to-do list in a JSON file and Run is a
// setInterval that works through it, so posts only go out while the backend
// runs.
package posttoinstagram

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// GraphURL is where the Instagram API with Instagram Login answers.
const GraphURL = "https://graph.instagram.com"

// Client calls the Instagram API.
type Client struct {
	// BaseURL is GraphURL, or a test server.
	BaseURL string
	// HTTP sends the requests.
	HTTP *http.Client
	// Wait is how long to wait between checks that Instagram has read the
	// photo, before it's published.
	Wait time.Duration
}

// NewClient is a Client for the real Instagram API.
func NewClient() *Client {
	return &Client{BaseURL: GraphURL, HTTP: &http.Client{Timeout: 60 * time.Second}, Wait: 3 * time.Second}
}

// Error is a call to Instagram that failed, with a message a user can read.
type Error struct {
	// Message says what went wrong, with Instagram's own message when it
	// sent one.
	Message string
	// Status is Instagram's HTTP status, or 0 when no answer came.
	Status int
}

func (e *Error) Error() string { return e.Message }

// Account is the Instagram account a token posts as.
type Account struct {
	// UserID is the account's ID, which posts are made under.
	UserID string `json:"user_id"`
	// Username is the account's @name, without the @.
	Username string `json:"username"`
}

// Me is the account token posts as. It also checks the token works.
func (c *Client) Me(ctx context.Context, token string) (Account, error) {
	var out Account
	q := url.Values{"fields": {"user_id,username"}}
	if err := c.call(ctx, http.MethodGet, "/me", token, q, &out); err != nil {
		return Account{}, err
	}
	if out.UserID == "" {
		return Account{}, &Error{Message: "Instagram didn't say which account the token is for."}
	}
	return out, nil
}

// Post is a photo to publish.
type Post struct {
	// ImageURL is the public URL of the JPEG Instagram downloads.
	ImageURL string
	Caption  string
	// AltText describes the photo for screen readers; "" leaves it out.
	AltText string
}

// Published is a post Instagram has put up.
type Published struct {
	// MediaID is the post's ID on Instagram.
	MediaID string `json:"mediaId"`
	// Permalink is the post's link, such as https://www.instagram.com/p/….
	// It is "" when Instagram didn't send one.
	Permalink string `json:"permalink"`
}

// containerReadTries is how many times Publish checks that Instagram has
// read the photo before it gives up.
const containerReadTries = 20

// Publish puts p up on Instagram now, in Instagram's three steps: make a
// media container from the image's URL, wait until Instagram has read it,
// then publish the container.
func (c *Client) Publish(ctx context.Context, token string, p Post) (Published, error) {
	me, err := c.Me(ctx, token)
	if err != nil {
		return Published{}, err
	}
	form := url.Values{"image_url": {p.ImageURL}, "caption": {p.Caption}}
	if p.AltText != "" {
		form.Set("alt_text", p.AltText)
	}
	var container struct {
		ID string `json:"id"`
	}
	if err := c.call(ctx, http.MethodPost, "/"+me.UserID+"/media", token, form, &container); err != nil {
		return Published{}, err
	}
	if err := c.waitForContainer(ctx, token, container.ID); err != nil {
		return Published{}, err
	}
	var media struct {
		ID string `json:"id"`
	}
	publish := url.Values{"creation_id": {container.ID}}
	if err := c.call(ctx, http.MethodPost, "/"+me.UserID+"/media_publish", token, publish, &media); err != nil {
		return Published{}, err
	}
	out := Published{MediaID: media.ID}
	var link struct {
		Permalink string `json:"permalink"`
	}
	// The post is up even if its link can't be read.
	if err := c.call(ctx, http.MethodGet, "/"+media.ID, token, url.Values{"fields": {"permalink"}}, &link); err == nil {
		out.Permalink = link.Permalink
	}
	return out, nil
}

// waitForContainer checks the container's status_code until Instagram has
// read the photo (FINISHED), and fails when it couldn't.
func (c *Client) waitForContainer(ctx context.Context, token, id string) error {
	for range containerReadTries {
		var status struct {
			StatusCode string `json:"status_code"`
		}
		if err := c.call(ctx, http.MethodGet, "/"+id, token, url.Values{"fields": {"status_code"}}, &status); err != nil {
			return err
		}
		switch status.StatusCode {
		case "FINISHED", "PUBLISHED":
			return nil
		case "ERROR", "EXPIRED":
			return &Error{Message: "Instagram couldn't read the photo. Check that its JPEG opens at its link and is between 4:5 and 1.91:1."}
		}
		select {
		case <-ctx.Done():
			return &Error{Message: "Instagram took too long to read the photo. Try again."}
		case <-time.After(c.Wait):
		}
	}
	return &Error{Message: "Instagram took too long to read the photo. Try again."}
}

// Refresh swaps a long-lived token for a new one that lasts another 60
// days. Instagram only refreshes a token that's at least a day old.
func (c *Client) Refresh(ctx context.Context, token string) (string, error) {
	var out struct {
		AccessToken string `json:"access_token"`
	}
	q := url.Values{"grant_type": {"ig_refresh_token"}}
	if err := c.call(ctx, http.MethodGet, "/refresh_access_token", token, q, &out); err != nil {
		return "", err
	}
	if out.AccessToken == "" {
		return "", &Error{Message: "Instagram didn't send a refreshed token."}
	}
	return out.AccessToken, nil
}

// graphError is how Instagram describes a failed call.
type graphError struct {
	Error struct {
		Message string `json:"message"`
	} `json:"error"`
}

// call sends one request, with params in the query of a GET or as the form
// of a POST, and reads the JSON answer into out.
func (c *Client) call(ctx context.Context, method, path, token string, params url.Values, out any) error {
	params = cloneWith(params, "access_token", token)
	target := strings.TrimRight(c.BaseURL, "/") + path
	var body io.Reader
	if method == http.MethodGet {
		target += "?" + params.Encode()
	} else {
		body = strings.NewReader(params.Encode())
	}
	req, err := http.NewRequestWithContext(ctx, method, target, body)
	if err != nil {
		return fmt.Errorf("build Instagram request: %w", err)
	}
	if body != nil {
		req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	}
	res, err := c.HTTP.Do(req)
	if err != nil {
		return &Error{Message: "Couldn't reach Instagram. Check the backend's internet connection and try again."}
	}
	defer func() { _ = res.Body.Close() }()
	data, err := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if err != nil {
		return &Error{Message: "Couldn't read Instagram's answer. Try again.", Status: res.StatusCode}
	}
	if res.StatusCode >= 300 {
		return answerError(res.StatusCode, data)
	}
	if err := json.Unmarshal(data, out); err != nil {
		return &Error{Message: "Couldn't read Instagram's answer. Try again.", Status: res.StatusCode}
	}
	return nil
}

// answerError is a failed answer as an *Error, with Instagram's message.
func answerError(status int, data []byte) *Error {
	var ge graphError
	_ = json.Unmarshal(data, &ge)
	msg := strings.TrimSpace(ge.Error.Message)
	if status == http.StatusUnauthorized || status == http.StatusForbidden || strings.Contains(strings.ToLower(msg), "access token") {
		return &Error{Message: "Instagram refused the token. Make a new one in the Meta App Dashboard and save it in Settings. (" + orStatus(msg, status) + ")", Status: status}
	}
	return &Error{Message: "Instagram said: " + orStatus(msg, status), Status: status}
}

// orStatus is msg, or the HTTP status when Instagram sent no message.
func orStatus(msg string, status int) string {
	if msg != "" {
		return msg
	}
	return fmt.Sprintf("HTTP %d", status)
}

func cloneWith(v url.Values, key, value string) url.Values {
	out := url.Values{}
	for k, vs := range v {
		out[k] = append([]string(nil), vs...)
	}
	out.Set(key, value)
	return out
}

// IsError reports whether err is an *Error, and returns it.
func IsError(err error) (*Error, bool) {
	var ie *Error
	ok := errors.As(err, &ie)
	return ie, ok
}
