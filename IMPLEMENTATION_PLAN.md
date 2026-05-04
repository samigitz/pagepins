# Chrome Extension Implementation Plan

## Idea Summary

Build a Chrome extension that shows a small floating shortcut bar inside supported websites.

Purpose:

- save frequently used pages, filters, views, and searches
- group shortcuts by website
- reduce repeated navigation steps
- open saved destinations in one click

Examples:

- Jira: `My Open Bugs`
- Teamwork: `John's Tasks`
- CRM: `Pending Leads`
- Admin panel: `Failed Orders`

## Product Positioning

The idea is good, but `Dynamic Island` is not the best metaphor for Mac users.

Why:

- `Dynamic Island` is mainly known as an iPhone concept
- this extension is for desktop Chrome usage
- desktop users will understand a floating shortcut bar faster than a phone-inspired metaphor

Better product descriptions:

- `Touch Bar for websites`
- `Floating quick-access bar`
- `Contextual shortcut shelf`
- `Smart in-page favorites bar`

Recommended naming ideas:

- `PagePins`
- `QuickShelf`
- `SiteBar`
- `Web Touch Bar`

## Core Product Idea

The extension should work like this:

- user visits a website
- extension detects the site or domain
- a floating bar appears on the page
- the bar shows shortcuts only for that site
- user can save the current page as a shortcut
- clicking a shortcut opens that exact page instantly

This is different from browser bookmarks because:

- browser bookmarks are global and often hidden in the browser UI
- this tool is contextual and visible inside the app itself

## MVP Scope

Keep version 1 small and useful.

### MVP Features

- floating shortcut bar injected into the current page
- site-specific shortcuts by hostname or domain
- add current page as shortcut
- edit shortcut title
- delete shortcut
- reorder shortcuts
- minimize or hide the bar
- persist data in local Chrome storage
- open link in current tab
- simple settings popup

### Out Of Scope For MVP

- team sharing
- cloud sync
- AI suggestions
- auto-detect filters from page state
- advanced permissions model
- drag-and-drop visual designer

## User Flows

### Add Shortcut

- user opens a useful page in Jira or Teamwork
- clicks `+ Save current page`
- enters a shortcut name
- shortcut appears in the floating bar

### Use Shortcut

- user returns later to the same website
- floating bar appears automatically
- user clicks saved shortcut
- page opens immediately

### Manage Shortcuts

- user opens manage mode
- rename, reorder, or remove items

## Technical Architecture

### Extension Structure

- `manifest.json`
- `background.js` or `service-worker.js`
- `content-script.js`
- `content-style.css`
- `popup.html`
- `popup.js`
- `options.html` later if needed
- `icons/`

### Responsibilities

`content script`

- inject floating UI into the page
- detect current hostname
- read shortcuts for that site
- render buttons
- handle shortcut click actions

`background/service worker`

- support extension lifecycle
- future support for commands, messaging, and sync

`popup`

- quick management UI
- add current page
- view current-site shortcuts
- enable or disable current domain

`chrome.storage.local`

- store shortcuts by site

## Suggested Data Model

```json
{
  "sites": {
    "teamwork.com": [
      {
        "id": "sc_001",
        "title": "John Tasks",
        "url": "https://app.teamwork.com/tasks?assignee=john",
        "createdAt": 1780000000,
        "order": 1
      }
    ],
    "mycompany.atlassian.net": [
      {
        "id": "sc_002",
        "title": "My QA Bugs",
        "url": "https://mycompany.atlassian.net/issues/?filter=12345",
        "createdAt": 1780000100,
        "order": 1
      }
    ]
  },
  "settings": {
    "barPosition": "bottom",
    "collapsed": false,
    "openMode": "same_tab"
  }
}
```

## Domain Strategy

This part matters a lot.

Possible approaches:

- exact hostname match
- root domain match
- custom grouping rules

Recommended MVP approach:

- default to exact hostname
- allow root-domain grouping later if needed

Examples:

- `mycompany.atlassian.net` should usually have its own shortcuts
- `teamwork.com` or workspace subdomains may need grouping rules later

## UI Direction

Best desktop UI direction:

- small floating horizontal pill bar
- bottom center or top center by default
- translucent background
- rounded buttons
- compact labels
- minimize button
- overflow menu for many shortcuts

Avoid:

- big sidebars
- aggressive popups
- blocking content
- too much animation

This should feel light and fast, not intrusive.

## UX Decisions To Make Early

### Bar Position

Recommended:

- bottom center by default

Why:

- less likely to conflict with web app headers and menus

### Shortcut Format

Recommended:

- title with optional icon later

### Click Behavior

Recommended:

- open in same tab by default
- add new-tab support later

### Add Action

Recommended:

- save exact current URL first
- add clean URL or parameter rules later if needed

## Risks And Edge Cases

### 1. Some Filters Are Not Stored In The URL

Some apps keep state in JavaScript only.

Impact:

- saved shortcut may not reproduce the exact screen

Mitigation:

- MVP supports URL-based navigation only
- document this limitation clearly

### 2. Floating Bar May Overlap Page UI

Mitigation:

- add minimize support in MVP
- add draggable position in phase 2 if needed

### 3. Too Many Shortcuts

Mitigation:

- horizontal scrolling or overflow menu
- consider showing only the most important items later

### 4. Sensitive URLs

Some systems may include tokens or private query parameters.

Mitigation:

- warn users before saving URLs that look sensitive
- sanitize obvious unsafe parameters later

## Implementation Phases

### Phase 1: Foundation

- create extension scaffold
- set up Manifest V3
- inject content script
- confirm the floating bar renders on allowed pages

### Phase 2: Storage And Site Logic

- detect hostname
- save and load shortcuts by site
- build create, read, and delete actions

### Phase 3: Floating Bar UI

- render shortcut buttons
- add collapsed state
- add basic styling
- support click navigation

### Phase 4: Popup Management

- add current page from popup
- list current-site shortcuts
- rename, delete, and reorder shortcuts

### Phase 5: Polish

- empty states
- duplicate prevention
- lightweight animations
- basic error handling
- settings persistence

### Phase 6: Test And Package

- test on Jira, Teamwork, and one generic site
- verify storage behavior
- load unpacked extension in Chrome
- prepare README and screenshots

## MVP Success Criteria

The MVP is successful if:

- user can save the current page in one click
- shortcut appears only on the matching website
- clicking a shortcut reopens that page reliably
- the bar does not break page layout
- user can manage shortcuts without confusion

## Honest Product Assessment

This is a good idea.

Why it is good:

- clear real-world problem
- easy to explain
- strong productivity value
- useful in work software with repetitive navigation
- small enough for a practical MVP

What will make it succeed:

- keep it simple
- make it fast
- make it non-intrusive
- focus on URL-based saved views first

What could make it fail:

- trying to do too much in version 1
- over-designing the UI
- depending on complex per-site automation too early

## Recommended First Build Scope

- Chrome extension
- floating bar
- per-site shortcuts
- add current page
- open, delete, and reorder
- local storage only

## PM-Friendly Explanation

This extension helps users open their most-used pages inside work systems with one click. Instead of repeating filters and navigation every time, they get a small floating shortcut bar that is specific to each website. The first version should focus on saving the current page and reopening it quickly, which gives clear productivity value without making the product too complex.
