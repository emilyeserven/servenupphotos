# Times across timezones

A camera keeps one clock, and on a day you cross timezones (a flight, a border) it can be wrong for part of a session: it may stay on home time, have been set to the destination's time before leaving, or just be off by some amount nobody remembers. **Update Data → Times across timezones** (`/update-data/timezones`) fixes a session of photos at once.

> **Frontend analogy:** the camera stores a naive `Date` string with no offset, like `"2026-10-01T18:15"` with no `Z`. The fix reads each string in the timezone the camera's clock was on (or with the clock's known error), turns it into a real instant, and formats that instant again in the timezone the photo was actually taken in: `Temporal.PlainDateTime` → `ZonedDateTime` → `withTimeZone()` → back to a plain date-time.

## Using it

1. **From** and **To (optional)** pick a day, or the first and last day of a range. They list every photo from Photos in Flight and the Gallery (with their [local edits](combined-data-store.md#local-edits)) whose clock time or current time is in those days, in the order the camera took them, so a photo already fixed onto the next day still shows. Nothing is listed until **From** is picked.
2. **Start timezone** and **End timezone** are IANA timezones (type a city, such as Tokyo), each shown with its offset on the **From** day, daylight saving included. The start one begins as the browser's own.
3. **The camera's clock was set to**:
   - **Start timezone** (the default): it stayed on home time.
   - **End timezone**: it was set to the destination's time before leaving.
   - **Another timezone**: pick it.
   - **Don't know**: pick one of the photos and enter its real local time, such as from a phone photo of the same moment. That tells how far the clock was from UTC, and the other photos move by as much. The real time is read in the timezone of the side the photo is marked on.
4. Each photo is **Before** (the default), **After** or **Leave out**. **After from here** marks that photo and every later one as after; photos left out keep their choice. Photos taken in the clock's own timezone keep their time.
5. The preview lists each photo's time **Now** and **After the fix**, how far it moves, and **Moves to …** when it lands on another day. Under it are the [knock-on effects](#knock-on-effects).
6. **Fix N photos' times** keeps the new times, and says how many it fixed.

## What it writes

Each fixed time goes into the photo's `customCreateDate` (see [Date taken](data-model.md#date-taken)); the EXIF `createDate` is kept as it is. A photo whose fixed time is its EXIF time gets `null`, so a wrong earlier fix is undone. The times are worked out from the EXIF date (or from `customCreateDate` when the EXIF has none), never from an earlier fix, so running it again with other timezones replaces the last fix rather than adding to it. No offset is stored: the portfolio treats every time as the local time where the photo was taken.

They're kept as [local edits](combined-data-store.md#local-edits), counted by the sync button, until **Commit** saves them.

## Knock-on effects

Changing a time can move a photo to another day or change the order of a day's photos, so the preview says:

- How many photos move to another day: the portfolio's Timeline and the Grid's date sort put them on the new day.
- While the [Trips plugin](../plugins/trips/docs/README.md#the-trips-plugin) is on (its `TripLineShiftNotes`, in the `timezone-shift.notes` slot): [Trip Lines](../plugins/trips/docs/trip-lines.md) lists the photos under their new day, and automatic trip lines are redrawn in the new order at the next Commit, so they need nothing.
- Also from Trips, each day with a trip line marked by hand that the fix touches, with a link to it on Trip Lines (`tripLineEffects` in the plugin's `utils/time-shift-lines.ts`):
  - photos it goes through move off that day: the Dashboard's [Needs Attention](dashboard.md) lists it as out of date until it's redone;
  - other photos move onto that day: any with an exact spot aren't on the line, so Needs Attention lists it too;
  - only the order of its photos changes: Needs Attention doesn't catch that, so check the line by hand.

The work is in `utils/timezone-shift.ts` (timezone arithmetic with `Intl.DateTimeFormat`), `utils/clock-setting.ts` (what the camera's clock kept) and `utils/timezone-shift-plan.ts` (which photos are on the day, and what each becomes); the dialog is in `components/timezone-shift/`.
