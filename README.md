# IntraHub

Intramural event management for student council admins: create events, pull signups straight from the Google Form responses sheet, resolve who's actually partnered with whom, take attendance live on a phone at the gym door, and export the whole season to CSV in one click.

**The one-liner:** it replaced a shared Google Sheet that three people were editing at once, and the clipboard we used to take attendance with.

**[Live app →](https://intrahub.vercel.app/)** (sign-in is Google OAuth restricted to whitelisted admins, so the login screen is as far as a visitor gets)

Built by [Kaley Wu](https://github.com/kaleyw), incoming Computer Science student, University of Waterloo.

## Why this exists

My school's intramural program ran on a Google Form feeding a spreadsheet. That worked until it didn't:

- **Attendance was paper.** Print the signup list, tick names with a pen at the gym, type it back in later that night.
- **Partner signups were a manual puzzle.** A doubles badminton event means cross-referencing every "who's your partner?" answer against every other row by hand to find out who actually listed each other back — and students type names inconsistently, so it never lined up cleanly.
- **Multiple admins meant collisions.** Two people editing the same sheet during an event, overwriting each other's cells.
- **Reporting was an evening of work.** Counting present/absent per event, by hand, to report totals.

IntraHub was used to run **10+ events and 600+ student signups** across a season. Attendance moved to a phone, partner matching became automatic, and the end-of-season report became one button.

## Features

- **Event management:** create intramural events with sport, date, capacity, and format (solo / partner / team). Upcoming and Past tabs, live capacity bars.
- **Google Sheets signup import:** point an event at the Form-responses sheet and map its columns (name, student ID, partner, song request). Column mapping is auto-guessed from the header row, so setup is usually one click of confirmation.
- **Partner matching:** the piece that saved the most time. For partner events it resolves each signup against the others and marks a pair **confirmed** when both students listed each other, **unconfirmed** when the match is one-sided. Team events get per-teammate `mutual` flags. See [Engineering notes](#engineering-notes) for how it handles messy name entry.
- **Live attendance:** tap present/absent per student. Updates push to every admin's screen in real time via Firestore snapshot listeners, so two people can work opposite ends of the same roster without collisions.
- **Walk-ins:** students who show up without signing up get added on the spot and folded into the same roster and export.
- **Student profiles:** a per-student view of every event they signed up for and whether they attended, built from the attendance history.
- **Banned / flagged students:** keep a list with reasons (for repeat no-shows), surfaced during check-in.
- **Song requests:** events collect music suggestions; blank and joke-negative answers ("no", "n/a", "idk") are filtered out so the list is only real suggestions.
- **One-click CSV export:** per-event attendance (with present/absent/pending totals appended) or an all-events season summary. Both via PapaParse, with a UTF-8 BOM so Excel renders accented names correctly.
- **Year reset:** clears events and attendance for a new school year while preserving the admin whitelist and integration settings. Never touches the Google Sheets.

## Architecture

```
React + Vite (client)  ──▶  Firebase Auth (Google OAuth)
  CSS Modules, no UI library
  react-router-dom              Cloud Firestore  ──▶ security rules enforce
                                  onSnapshot            admin-only read/write
                                  real-time reads
                                  ▲
                                  │
                             Google Sheets API v4 (read-only, API key)
                               signup rows imported per event
```

No backend of my own — Firestore *is* the backend, and its security rules are the authorization layer. Deployed on Vercel as a static SPA.

**Data model** (Firestore collections):

| Collection | Doc ID | Notes |
|---|---|---|
| `events` | auto | sport, date, capacity, format, status, `sheetId` + `columnMap`, `createdBy` |
| `attendance` | `{eventId}_{studentKey}` | present/absent only — a missing doc *means* pending |
| `admins` | the admin's email | membership here **is** the access whitelist |
| `bannedStudents` | auto | name / studentId / reason |
| `settings` | `global` | Sheets API key, `updatedBy` |

Students are never Firestore documents. They live in the Google Sheet (the source of truth for signups) and are identified by a derived `studentKey`; only attendance marks and walk-ins get persisted.

## Security model

- **Google OAuth** via Firebase Auth — no passwords stored or handled.
- **Admin whitelist:** signing in with Google is not enough. The account's email must exist as a document ID in the `admins` collection. Admins add and remove each other in-app.
- **Enforced server-side, not in the UI.** [`firestore.rules`](firestore.rules) gates *every* read and write on that whitelist check:

  ```
  function isAdmin() {
    return request.auth != null
      && exists(/databases/$(database)/documents/admins/$(request.auth.token.email));
  }
  ```

  The route guards in the React app are convenience, not security — bypassing them gets you a UI that can't read anything. Students never authenticate at all, so they have no path to any data.
- **Audit trail:** writes are attributed. Events carry `createdBy`, attendance marks carry `markedBy` + `markedAt`, settings carry `updatedBy`.
- The first admin has to be seeded by hand in the Firebase Console, since rule-gated writes can't create the very first whitelist entry.

## Engineering notes

The interesting problems here were all caused by real, messy human input.

**Name matching.** Students write partner names inconsistently — nicknames, missing surnames, reordered names, "and" vs "&" vs a comma. [`partnerMatching.js`](src/utils/partnerMatching.js) normalizes case and whitespace, splits partner fields on any of `, ; / & and` or newlines, and then compares names by **token subset**: "Alex Chen" matches "Alex Wei Chen" because every token of the shorter name appears in the longer one. It only applies that rule when both names have 2+ tokens, so a lone first name can't false-positive onto the wrong person.

**Attendance as absence.** Attendance docs exist only for present/absent; pending is represented by *no document*. Resetting a student to pending deletes the record. This keeps the collection proportional to marks actually made rather than roster size × events, and makes "pending" a derived value that can never drift out of sync.

**Stable student keys.** [`studentKey.js`](src/utils/studentKey.js) derives one identifier that is safe as both a Firestore doc ID and a URL segment, preferring the mapped student ID (usually an email) and falling back to a name slug. That single function is why attendance IDs and the `/students/:studentKey` route can't disagree with each other.

**O(1) roster lookups.** `useAttendance` returns a `Map` keyed by student key rather than an array, so each of ~100 rendered student rows looks up its own status without scanning the list.

## Running it locally

Prereqs: Node 18+, a Firebase project with Firestore and Google sign-in enabled, and a Google Cloud API key with the Sheets API enabled.

```bash
npm install
cp .env.example .env.local   # fill in your Firebase web config
npm run dev
```

Then:

1. In the Firebase Console, create the first document in `admins` — the ID must be your Google account's email.
2. Deploy the rules: `firebase deploy --only firestore:rules` (or paste [`firestore.rules`](firestore.rules) into the Console).
3. Sign in, then add your Sheets API key under **Settings → Integrations**.

## Known limitations

Honest ones, in rough order of how much they'd bother me if this were still in use:

- **The Sheets import needs a link-shared sheet.** It reads via an API key rather than OAuth, which means the target spreadsheet must be shared "Anyone with the link → Viewer" for the request to succeed. That's fine for a signup form's responses, but it's a real constraint and it's the piece I'd replace first — with a proper OAuth flow or a service account, so private sheets work.
- **The Sheets API key is stored in Firestore** and reaches the browser, because there's no backend to proxy through. It's admin-read-only and scoped to the Sheets API, but a server-side proxy would be the right answer.
- **A student's identity is their name (or form-entered ID).** Two students with the same name and no student ID collapse into one key. A real student roster with real IDs would fix this.
- **No tests.** This was built and shipped under event deadlines. The partner-matching and key-derivation utils are pure functions and are the obvious place to start.
- **Year Reset is irreversible** — it's behind a Danger Zone tab and a confirmation modal, but there's no export-before-wipe safety net.

## Status

Shipped and used in production for a season of intramural events. I graduated in June 2026, so it's no longer actively maintained — it's here as a portfolio piece and as something the incoming council could pick up.
