# On the portfolio

The portfolio writes each place, city and country the way the [Localizations plugin](../../localizations/docs/on-the-portfolio.md)'s **Script display** says, in English while it's off.

A photo with places shows them as a phrase before its city, such as “In 경복궁 by 근정문, 서울”. Each relation word is written the chosen way from its [localization for the photo's country](../../localizations/docs/localizations.md#relation-words) (the custom country, or else the EXIF one), such as “경복궁에서 근정문 옆, 서울”, falling back the same way names do; a word with no localization for that country stays in English. Between a place and one it's in, the phrase uses the places' [connecting word](places.md#connecting-words), such as “In Astoria, Queens”. A photo without places, or whose places aren't in `PLACES.json`, shows only its city and country; the old `placeName` isn't shown, so give the photo places on the Photo page instead. Places only show once **Commit** has rebuilt `ALLPHOTOS.json` and `PLACES.json` before the pull request merges. The Table sorts the Place column by the English names whichever way it's shown.

The Grid shows the place under each title with **Show info** on.

`pnpm photos:local` also writes `PLACES.local.json` and `LOCALIZATIONS.local.json` next to the committed files, and the local portfolio refreshes them from a running photo pipeline on each page load, so it shows places and localizations saved in the pipeline, committed or not ([local photo data](../../../docs/local-photo-data.md)).
