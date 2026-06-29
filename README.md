# PagePins Chrome Extension

PagePins is a small Chrome extension that adds a floating shortcut bar inside websites. Users can save the current page for a specific site and reopen that page with one click later.

## MVP Features

- floating in-page shortcut bar
- movable floating bar with saved per-site position
- per-site saved shortcuts
- temporary per-site disable from the browser toolbar popup
- save current page
- automatic 2-character shortcut icons with manual override
- open shortcuts in the current tab
- rename, reorder, and delete shortcuts from the popup
- collapse the floating bar per site

## Files

- `manifest.json` Chrome extension manifest
- `background.js` first-run storage defaults
- `storage.js` shared local storage helper
- `content-script.js` floating in-page bar logic
- `content-style.css` in-page bar styling
- `popup.html` popup UI
- `popup.css` popup styles
- `popup.js` popup interactions

## Load In Chrome

1. Open `chrome://extensions`
2. Turn on `Developer mode`
3. Click `Load unpacked`
4. Select this folder:
   `/Users/sampatharachchige/Sites/test/chrome_plugin`

## How To Use

1. Open a normal website page
2. Use the floating `+ Save` button or the extension popup
3. Give the shortcut a name
4. Click the saved shortcut later to reopen that page

Tip:
- In the floating bar, `Alt` or `Option` + click on a shortcut deletes it quickly

## Current Limitations

- shortcuts are URL-based only
- apps that do not keep state in the URL may not fully restore a filtered view
- data is stored locally in the browser only
