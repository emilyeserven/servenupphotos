package github

import (
	"context"
	"net/http"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/emilyeserven/servenupphotos/apps/be-pipeline/internal/settings"
)

// The page layouts a photo book's page can have, and how many photos each
// holds.
var photoBookLayouts = map[string]int{
	// One photo over the whole page, its caption at the bottom.
	"full": 1,
	// Two photos down the left side, their captions beside them on the right.
	"pair-left": 2,
	// Two photos down the right side, their captions beside them on the left.
	"pair-right": 2,
	// Two portrait photos side by side on the left, their captions on the
	// right.
	"verticals-left": 2,
	// The same, mirrored: the photos on the right, their captions on the left.
	"verticals-right": 2,
	// One of the book's other pages, such as one the publisher requires or a
	// bio page: no photos; its name, or what it is generated from (Generated).
	"other": 0,
	// A text page: a title and text, with as many photos under them as the
	// page was given, up to maxTextPagePhotos.
	"text": textPagePhotos,
}

// textPagePhotos stands for a text page's count of photos, which is however
// many places the page was given, up to maxTextPagePhotos.
const textPagePhotos = -1

// maxTextPagePhotos is the most photos a text page can hold, and
// maxTextPageColumns the most columns its text can flow into.
const (
	maxTextPagePhotos  = 4
	maxTextPageColumns = 3
)

// The most pages a photo book can have, and the most characters of a
// caption written by hand.
const (
	maxPhotoBookPages     = 500
	maxPhotoBookCaption   = 2000
	maxPhotoBookPageText  = 5000
	maxPhotoBookPathChars = 500
)

// PhotoBook is a photo book file: a rough mockup of a photo book's pages,
// made on the Photo Book page to plan one before laying it out for real.
type PhotoBook struct {
	// ID is made from the name when the book is made, and kept after that.
	ID string `json:"id"`
	// Name is how the Photo Book page lists it, such as "Korea 2026".
	Name string `json:"name"`
	// Template is the ID of the caption template its captions are filled in
	// with, or "" for the page's default.
	Template string `json:"template"`
	// Album is the ID of the album the book's photos come from, or "" while
	// none is picked.
	Album string `json:"album"`
	// Pages are every page made for the book, ones that could be used,
	// newest last.
	Pages []PhotoBookPage `json:"pages"`
	// Order is the IDs of the pages that will be used, in the book's order;
	// nil in a book made before, whose pages are then all in it. A spread is
	// listed by its first page.
	Order *[]string `json:"order,omitempty"`
	// Size is the printed book's page size, which sets the shape the Photo
	// Book page draws its pages in; nil for the default, BookWright's large
	// landscape page.
	Size *PhotoBookSize `json:"size,omitempty"`
	// Layouts are the page layouts made on the book's Layouts tab, which its
	// pages can have besides the built-in ones.
	Layouts []PhotoBookLayout `json:"layouts,omitempty"`
	// HiddenLayouts are the built-in layouts the book's Photo Pages leave
	// out of their layout pickers, so its own are used instead.
	HiddenLayouts []string `json:"hiddenLayouts,omitempty"`
	// Budget is how many pages the printed book should have and can have at
	// most; nil when none is set.
	Budget *PhotoBookBudget `json:"budget,omitempty"`
	// NoTitles is true when no photo page of the book shows its title, set
	// on its Info tab.
	NoTitles bool `json:"noTitles,omitempty"`
	// NoCaptionTitles is true when the book's captions leave their first
	// line, the photo's title, off and draw every line alike, set on its
	// Info tab.
	NoCaptionTitles bool `json:"noCaptionTitles,omitempty"`
	// LensPrefixes are lenses whose names the book's captions write without
	// the words they start with, set on its Info tab.
	LensPrefixes []PhotoBookLensPrefix `json:"lensPrefixes,omitempty"`
	// CameraNames are cameras the book's captions call by another name, set
	// on its Info tab.
	CameraNames []PhotoBookCameraName `json:"cameraNames,omitempty"`
	// Cover is the book's cover from its Cover tab; nil while it has the
	// Cover tab's defaults.
	Cover *PhotoBookCover `json:"cover,omitempty"`
	// Blurb is the sizes of the PDFs **PDF for Blurb** makes, set on its
	// Info tab; nil for a Large Landscape book of 78 pages.
	Blurb *PhotoBookBlurb `json:"blurb,omitempty"`
	// Portfolio is true when the portfolio's Books page shows the book, drawn
	// from this file, set by **Show on portfolio** on its Info tab.
	Portfolio bool `json:"portfolio,omitempty"`
	// DriveLink is the Google Drive link the finished book downloads from,
	// such as its PDFs shared from a Drive folder, set on its Info tab; ""
	// while there's none.
	DriveLink string `json:"driveLink,omitempty"`
}

// PhotoBookBudget is a book's page budget, counted in printed pages (a
// spread is two): the number aimed for and the most it can have. 0 is not
// set.
type PhotoBookBudget struct {
	// Target is the number of pages aimed for; 0 for none.
	Target int `json:"target,omitempty"`
	// Max is the most pages the book can have; 0 for none.
	Max int `json:"max,omitempty"`
}

// PhotoBookSize is a book's page size: its width and height in unit.
type PhotoBookSize struct {
	// Width is the page's width, more than 0.
	Width float64 `json:"width"`
	// Height is the page's height, more than 0.
	Height float64 `json:"height"`
	// Unit is "in", "cm", "mm", "pt" or "px".
	Unit string `json:"unit"`
}

// The units a book's page size can be in, and the largest number a side
// can be in any of them.
var (
	photoBookUnits      = []string{"in", "cm", "mm", "pt", "px"}
	maxPhotoBookSideLen = 100000.0
)

// PhotoBookPage is one page of a photo book.
type PhotoBookPage struct {
	// ID tells the page from the others in its book.
	ID string `json:"id"`
	// Name is what the page is called on the Photo Book page, such as
	// "Bicycles, by place"; "" for none.
	Name string `json:"name,omitempty"`
	// LinkNext is true when the page and the one after it among the pages
	// make a two-page spread.
	LinkNext bool `json:"linkNext,omitempty"`
	// Tags are free-form labels for sorting pages into alternatives, such
	// as "by place" or "by theme"; a spread's are its pages' together.
	Tags []string `json:"tags,omitempty"`
	// Alternates names the group of alternate pages and spreads the page is
	// in, such as "alt-1", one of which is picked for the book; "" for none.
	// A spread's pages share it.
	Alternates string `json:"alternates,omitempty"`
	// Hidden is true on an alternate that lost to the one picked, kept but
	// not shown on Photo Pages.
	Hidden bool `json:"hidden,omitempty"`
	// Layout is "full", "pair-left", "pair-right", "verticals-left",
	// "verticals-right", "other", "text", or the ID of one of the book's
	// layouts.
	Layout string `json:"layout"`
	// Title is shown above the page's top photo; nil for none.
	Title *string `json:"title"`
	// Text is a text page's words under its title, in Markdown; "" for none.
	Text string `json:"text,omitempty"`
	// Columns is how many columns a text page's text flows into, 1 to
	// maxTextPageColumns; 0 (absent) for one.
	Columns int `json:"columns,omitempty"`
	// TextSide is the side of its photos a text page's text goes on, "left"
	// or "right", set on the page; "" (absent) for above them.
	TextSide string `json:"textSide,omitempty"`
	// Generated is what one of the book's other pages draws from the
	// book's data, such as a Places Index; nil for a page that shows only
	// its name, and on every page that isn't an other page.
	Generated *PhotoBookGenerated `json:"generated,omitempty"`
	// Slots are the page's photo places, as many as its layout holds.
	Slots []PhotoBookSlot `json:"slots"`
}

// PhotoBookSlot is one photo's place on a page, with its caption.
type PhotoBookSlot struct {
	// Photo is the photo file's path, or "" while the place is empty.
	Photo string `json:"photo"`
	// Caption is a caption written by hand; nil to fill it in from the
	// photo with the book's caption template.
	Caption *string `json:"caption"`
	// Hidden is the parts of the photo's location its caption fills in
	// without in this book, to keep a long place name short: "place:<id>",
	// "placeName", "city", "state" or "country". Left out when there are none.
	Hidden []string `json:"hidden,omitempty"`
}

// SavePhotoBook saves book as <folder>/photobooks/<id>.json, new or
// replacing the one there, in the pending changes.
func (c *Client) SavePhotoBook(ctx context.Context, gh settings.GitHub, book PhotoBook) (EntryResult, error) {
	book, perr := validPhotoBook(book)
	if perr != nil {
		return EntryResult{}, perr
	}
	return c.saveEntry(ctx, gh, PhotoBooks, book.ID, book, func([]Entry) *PublishError { return nil })
}

// DeletePhotoBook removes the photo book named id in the pending changes.
func (c *Client) DeletePhotoBook(ctx context.Context, gh settings.GitHub, id string) (EntryResult, error) {
	return c.deleteEntry(ctx, gh, PhotoBooks, id, func([]Entry) *PublishError { return nil })
}

// validPhotoBook checks b and returns it as it will be saved: its name
// and album trimmed, each page with as many slots as its layout holds, and
// its order listing only its pages, each once.
func validPhotoBook(b PhotoBook) (PhotoBook, *PublishError) {
	out := PhotoBook{ID: strings.TrimSpace(b.ID), Name: strings.TrimSpace(b.Name), Template: strings.TrimSpace(b.Template), Album: strings.TrimSpace(b.Album), NoTitles: b.NoTitles, NoCaptionTitles: b.NoCaptionTitles, Portfolio: b.Portfolio}
	if perr := validEntryID(PhotoBooks.Name, out.ID); perr != nil {
		return out, perr
	}
	if out.Name == "" {
		return out, publishErr(http.StatusBadRequest, "Give the photo book a name.")
	}
	if slices.ContainsFunc([]string{out.Name, out.Template, out.Album}, tooLongEntryText) {
		return out, publishErr(http.StatusBadRequest, "Keep the name to %d characters.", maxEntryTextLength)
	}
	if len(b.Pages) > maxPhotoBookPages {
		return out, publishErr(http.StatusBadRequest, "A photo book can have up to %d pages.", maxPhotoBookPages)
	}
	layouts, perr := validPhotoBookLayouts(b.Layouts)
	if perr != nil {
		return out, perr
	}
	out.Layouts = layouts
	if out.HiddenLayouts, perr = validHiddenLayouts(b.HiddenLayouts); perr != nil {
		return out, perr
	}
	if perr = validPhotoBookCaptionNames(b, &out); perr != nil {
		return out, perr
	}
	if out.DriveLink, perr = validDriveLink(b.DriveLink); perr != nil {
		return out, perr
	}
	if perr = validPhotoBookPrint(b, &out); perr != nil {
		return out, perr
	}
	counts := photoBookSlotCounts(layouts)
	out.Pages = make([]PhotoBookPage, 0, len(b.Pages))
	for i, page := range b.Pages {
		p, perr := validPhotoBookPage(page, i+1, counts)
		if perr != nil {
			return out, perr
		}
		if slices.ContainsFunc(out.Pages, func(o PhotoBookPage) bool { return o.ID == p.ID }) {
			return out, publishErr(http.StatusBadRequest, "Page %d has the same ID as another page.", i+1)
		}
		out.Pages = append(out.Pages, p)
	}
	out.Order = validPhotoBookOrder(b.Order, out.Pages)
	if out.Size, perr = validPhotoBookSize(b.Size); perr != nil {
		return out, perr
	}
	out.Budget, perr = validPhotoBookBudget(b.Budget)
	return out, perr
}

// validPhotoBookBudget checks a book's page budget: each number from 0 to
// the most pages a book can have, and the target no more than the max. One
// with neither set is nil.
func validPhotoBookBudget(budget *PhotoBookBudget) (*PhotoBookBudget, *PublishError) {
	if budget == nil || (budget.Target == 0 && budget.Max == 0) {
		return nil, nil
	}
	for _, n := range []int{budget.Target, budget.Max} {
		if n < 0 || n > maxPhotoBookPages {
			return nil, publishErr(http.StatusBadRequest, "Give the page budget as numbers from 0 to %d.", maxPhotoBookPages)
		}
	}
	if budget.Max > 0 && budget.Target > budget.Max {
		return nil, publishErr(http.StatusBadRequest, "Make the target page count no more than the max.")
	}
	return budget, nil
}

// validPhotoBookSize checks a book's page size; nil stays nil.
func validPhotoBookSize(size *PhotoBookSize) (*PhotoBookSize, *PublishError) {
	if size == nil {
		return nil, nil
	}
	if !slices.Contains(photoBookUnits, size.Unit) {
		return nil, publishErr(http.StatusBadRequest, "Give the book's size in in, cm, mm, pt or px.")
	}
	for _, side := range []float64{size.Width, size.Height} {
		if !(side > 0 && side <= maxPhotoBookSideLen) {
			return nil, publishErr(http.StatusBadRequest, "Give the book's width and height as numbers more than 0.")
		}
	}
	return size, nil
}

// validPhotoBookOrder returns order without the IDs of pages that aren't
// there or that it lists twice; nil stays nil.
func validPhotoBookOrder(order *[]string, pages []PhotoBookPage) *[]string {
	if order == nil {
		return nil
	}
	kept := []string{}
	for _, id := range *order {
		there := slices.ContainsFunc(pages, func(p PhotoBookPage) bool { return p.ID == id })
		if there && !slices.Contains(kept, id) {
			kept = append(kept, id)
		}
	}
	return &kept
}

// tooLongEntryText reports whether s is longer than an entry's text can be.
func tooLongEntryText(s string) bool {
	return utf8.RuneCountInString(s) > maxEntryTextLength
}

// validPhotoBookPage checks page n of a book, whose layouts hold counts
// photos, and returns it with its title
// trimmed and its slots cut or filled to its layout's count.
func validPhotoBookPage(page PhotoBookPage, n int, counts map[string]int) (PhotoBookPage, *PublishError) {
	count, ok := counts[page.Layout]
	if !ok {
		return page, publishErr(http.StatusBadRequest, "Page %d has no layout the Photo Book knows.", n)
	}
	out := PhotoBookPage{ID: strings.TrimSpace(page.ID), Name: strings.TrimSpace(page.Name), LinkNext: page.LinkNext, Layout: page.Layout, Alternates: strings.TrimSpace(page.Alternates)}
	// Only an alternate can be hidden, so no page is lost from view for good.
	out.Hidden = page.Hidden && out.Alternates != ""
	if out.ID == "" || utf8.RuneCountInString(out.ID) > maxEntryTextLength {
		return out, publishErr(http.StatusBadRequest, "Page %d needs an ID.", n)
	}
	if tooLongEntryText(out.Name) || tooLongEntryText(out.Alternates) {
		return out, publishErr(http.StatusBadRequest, "Keep page %d's name and alternates group to %d characters.", n, maxEntryTextLength)
	}
	tags, perr := validPhotoBookTags(page.Tags, n)
	if perr != nil {
		return out, perr
	}
	out.Tags = tags
	if page.Title != nil {
		title := strings.TrimSpace(*page.Title)
		if utf8.RuneCountInString(title) > maxEntryTextLength {
			return out, publishErr(http.StatusBadRequest, "Keep page %d's title to %d characters.", n, maxEntryTextLength)
		}
		out.Title = &title
	}
	if out.Text, out.Columns, perr = validPhotoBookPageText(page, n); perr != nil {
		return out, perr
	}
	if out.TextSide, perr = validTextSide(page, n); perr != nil {
		return out, perr
	}
	if out.Generated, perr = validGeneratedPage(page, n); perr != nil {
		return out, perr
	}
	if count == textPagePhotos {
		count = min(len(page.Slots), maxTextPagePhotos)
	}
	out.Slots = make([]PhotoBookSlot, count)
	for i := range min(count, len(page.Slots)) {
		slot, perr := validPhotoBookSlot(page.Slots[i], n)
		if perr != nil {
			return out, perr
		}
		out.Slots[i] = slot
	}
	return out, nil
}

// validPhotoBookPageText is page n's text, trimmed, and its columns, from 1
// to maxTextPageColumns with 1 as 0: a text page's, its text up to
// maxPhotoBookPageText characters, and none on any other page.
func validPhotoBookPageText(page PhotoBookPage, n int) (string, int, *PublishError) {
	if page.Layout != "text" {
		return "", 0, nil
	}
	text := strings.TrimSpace(page.Text)
	if utf8.RuneCountInString(text) > maxPhotoBookPageText {
		return "", 0, publishErr(http.StatusBadRequest, "Keep page %d's text to %d characters.", n, maxPhotoBookPageText)
	}
	columns := min(max(page.Columns, 1), maxTextPageColumns)
	if columns == 1 {
		columns = 0
	}
	return text, columns, nil
}

// validPhotoBookSlot checks a photo's place on page n.
func validPhotoBookSlot(slot PhotoBookSlot, n int) (PhotoBookSlot, *PublishError) {
	out := PhotoBookSlot{Photo: strings.TrimSpace(slot.Photo), Caption: slot.Caption}
	hidden, perr := validHiddenParts(slot.Hidden, n)
	if perr != nil {
		return out, perr
	}
	out.Hidden = hidden
	if len(out.Photo) > maxPhotoBookPathChars {
		return out, publishErr(http.StatusBadRequest, "Page %d names a photo file that's too long.", n)
	}
	if out.Caption != nil && utf8.RuneCountInString(*out.Caption) > maxPhotoBookCaption {
		return out, publishErr(http.StatusBadRequest, "Keep each caption on page %d to %d characters.", n, maxPhotoBookCaption)
	}
	return out, nil
}

// The most tags a page can have.
const maxPhotoBookTags = 20

// validPhotoBookTags returns page n's tags trimmed, without empty ones or
// ones listed twice; nil when none is left.
func validPhotoBookTags(tags []string, n int) ([]string, *PublishError) {
	var out []string
	for _, tag := range tags {
		tag = strings.TrimSpace(tag)
		if tooLongEntryText(tag) {
			return nil, publishErr(http.StatusBadRequest, "Keep page %d's tags to %d characters each.", n, maxEntryTextLength)
		}
		if tag != "" && !slices.Contains(out, tag) {
			out = append(out, tag)
		}
	}
	if len(out) > maxPhotoBookTags {
		return nil, publishErr(http.StatusBadRequest, "Page %d can have up to %d tags.", n, maxPhotoBookTags)
	}
	return out, nil
}
