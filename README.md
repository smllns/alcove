# alcove

A personal library app: every book you own, where it lives at home, what you
thought of it, and the readers you follow.

![Every book on the shelves as a star in the sky, each writer's books joined in a constellation](docs/screenshots/hero-universe.jpg)

## A look around

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/shelf-grid.jpg" alt="The shelves as a grid of covers, the books being read first"></td>
    <td width="50%"><img src="docs/screenshots/book-page.jpg" alt="A book's page: the cover, the stars given, what it's about and a note stuck on"></td>
  </tr>
  <tr>
    <td><b>The shelves</b>: the books being read first, apart from the rest, each with how far it's got.</td>
    <td><b>A book's page</b>: the reader's copy (stars, notes, quotes, review) beside what's known of the book.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/book-story.jpg" alt="A copy's story: where it lives, home to shelf, its condition, when it was read and how it came"></td>
    <td><img src="docs/screenshots/places-house.jpg" alt="A flat drawn as a section through the house, its rooms and bookcases with the books on them"></td>
  </tr>
  <tr>
    <td><b>A copy's story</b>: where it lives, home down to shelf, what shape it's in, every time it was read.</td>
    <td><b>Places</b>: each home drawn as a section through the house, the books on its shelves.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/stats.jpg" alt="The reading year in the stats: books finished, a goal reached, start to finish, books and pages each month"></td>
    <td><img src="docs/screenshots/author-page.jpg" alt="An author's page: their photo and life, the reader and them in numbers, their books on the shelves"></td>
  </tr>
  <tr>
    <td><b>Stats</b>: an almanac of the library and the reading year, with a goal for it.</td>
    <td><b>An author's page</b>: their life, their books, and the reader and them in numbers.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dark-book.jpg" alt="A book's page in the dark theme"></td>
    <td align="center"><img src="docs/screenshots/phone-sheet.jpg" alt="On a phone: marking a book as being read, the day begun and the page reached" width="45%"> <img src="docs/screenshots/phone-reader.jpg" alt="On a phone: a reader's page, their favourite books and what they're reading" width="45%"></td>
  </tr>
  <tr>
    <td><b>After dark</b>: the same library once the lamps go on.</td>
    <td><b>On a phone</b>: installed on the home screen, a book marked in a tap; a reader's page.</td>
  </tr>
</table>

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query, react-three-fiber
for the 3D books, GSAP for choreographed motion and View Transitions between
pages. The API is Express 5 on Node with MongoDB.

```sh
cp server/.env.example server/.env   # once; then fill in MONGODB_URI
npm run dev        # site on :5173 and API on :3001 together
npm run build      # typecheck + build site (dist/) and API (server/dist/)
npm start          # production: one server for the API and the built site
npm run typecheck
npm run lint
npm run format
npm test           # the API, the client's logic, contrast and type sizes (vitest)
```

## What's in it

- **My books**: the shelf as a star chart (the "universe", writers' books
  joined in constellations), a grid of covers or a list; search, orders,
  sizes, a filter for books read but not owned.
- **Places**: each home drawn as a section through the house, its rooms,
  bookcases and shelves, with the books on them; or the same as plain cards.
  Books are moved between shelves by arranging them (long press, or
  Arrange), and found with "Show on the shelf" from a book's page.
- **Lists**: the reader's own lists (Want to read among them), other
  readers' public lists, lists kept from others, Open Library's lists and
  readers' lists there; books the catalogue doesn't have can be typed in.
- **Reading**: the books being read shown first in the grid and the list,
  apart from the rest; marked as read, being read, not yet or didn't finish
  right from the shelves, begun and finished today unless another day is given, and once
  read, rated and reviewed there too; the page a book being read is on (or
  how much of it, in percent), set there or on its page and shown as a line
  filling with gold (on the shelves and the reader's page too); every time
  a book was read kept (begun again, the time before goes among its reads;
  earlier ones added in its details), each counted in the stats and shown
  in its story; a goal of
  books for the year, set in Stats, with how it stands against the pace
  it needs.
- **Stats**: an almanac in chapters: the books stacked up against the house
  (or a block of flats), pages per month, start to finish, how books came,
  decades, lengths, publishers, writers; for all books, one home, or what was
  read in a year.
- **A book's page**: the reader's own copy (where it is, its state, notes,
  quotes, rating, review) kept apart from what's known about the book itself
  (about, author, its series laid out as a little shelf with the books
  missing from it, lists it's in, what to read next, other readers'
  reviews with hearts, ratings from Open Library and alcove together).
- **A book not on your shelves** (`/library/works/:key`, from the search,
  read-next and the author's other books): the same page with only what the
  catalogue knows, a band across the cover's corner saying _Not added_ and
  _Add to my library_ under it. One you own leads to your copy, its band
  saying _In library_.
- **An author's page**: their life, a timeline of their books (the reader's
  own marked, with the stars they gave), quotes, and their books as other
  readers of alcove have them. A writer is one writer however their name is
  spelled or written (Wikidata's names for them, in every script).
- **A reader's page** (`/library/readers/:username`, the reader's own at
  `/library/profile`): photo, name, about, books · followers · following,
  top four favourite books (dragged into order), favourite writers, what
  they're reading, their year, lists, quotes and books in common. Each part
  is shown to everyone, followers or only them; a closed page asks to be
  followed (Request → Accept / Decline). The reader edits it in place, and
  shares it (Share: a link to the page or to all their books, as anyone may
  open them, signed in or not; the phone's own sharing, or copied).
- **Feed** (a drawer in the header): what those you follow did with their
  books since you followed them (added, started, finished, reviewed), as far
  as each lets followers see, what was done for you (a heart on your review,
  a follow, a request, with Accept / Decline there), and alcove's own news.
  A dot shows when something is new.
- **Header**: a search over everything (⌘K): your own books, every book in
  Open Library (opening Add a book on the one chosen), readers (@name) and
  authors; the feed, settings and Add a book (by search, ISBN or barcode
  scan). The tabs end with the reader's own circle, leading to their page.
- **Settings**: profile (edited on the reader's page), appearance (light,
  dark or the device's), notifications on this device, places, library
  (import from Goodreads or StoryGraph, with undo; export; removing every
  book), sign-in, deleting the account; and for alcove's team, **News** (`/settings/news`: write, edit,
  take down).
- **An app of its own**: installable on a phone's home screen or a
  computer's dock (`public/manifest.webmanifest`), and **notifications**
  there (`public/sw.js`, Web Push): a heart on your review, a new follower,
  a request to follow you, alcove's news. On an iPhone they come only to
  alcove opened from the home screen (Share → Add to Home Screen). Books
  lent or borrowed are reminded of as they come due (a daily cron job).
- **Offline**: the app (kept by `public/sw.js`) and the reader's library
  (the whole shelf, places and lists, kept in IndexedDB by
  `shared/lib/offlineCopy.ts`) open with no connection; a barcode scanned
  in a shop is looked for among the reader's own books.
- **Shared links**: a link to alcove opens into a card (Open Graph:
  `public/og-image.jpg`, the tags in `index.html`); a link to a reader's
  page, a book or a writer into a card of its own, the server telling the
  page what's on it before it's sent (`server/src/pages`: the reader's name,
  photo and what they're reading, as far as anyone may see it; a book's
  title, writer and cover); each page names its tab
  (`usePageTitle`: "The Secret History · alcove"); search engines find the
  pages anyone may look at, listed for them in `/sitemap.xml`
  (`server/src/pages/sitemap.ts`: open readers' pages, the books of those
  who show them to everyone, those books and their writers), and nothing
  else of anyone's library (`public/robots.txt`).
- **Export**: every book as a CSV file laid out as Goodreads' export
  (Settings → Library, with the times read and books not finished), which
  Goodreads, StoryGraph and alcove read back.

**Without signing up**, anyone may look around: a book's page, a writer's,
a reader's page (as far as they show it to everyone) and public lists, with
the search over all of them, as anyone sent a link or finding alcove while
searching for a book would. Doing anything (adding a book, Want to read,
following, a heart, saving a list) asks them to join first
(`features/auth` JoinHost, `useMembersOnly`), and brings them back to the
same page once they have. The server lets a guest look only (`GET`) at those
(`lookingAround` in `server/src/app.ts`), as a reader no one follows
(`viewerId`), at a gentler rate (`guestLooks`); a reader's own library stays
theirs.

**A forgotten password** is set anew from a link mailed to the reader
(`/forgot`, then `/reset?token=`): good once, for an hour, kept only as a
hash, on the site's own address (`SITE_URL`, else Vercel's); every other
device is signed out. Mail goes from alcove's mailbox through its mail
server (`server/src/mail`, SMTP); without `SMTP_*` set it's written to the
server's log instead.

The start page invites a look around a reader's library before having one
(`pages/landing/LookAround`: a card taped on under the way in, live from
their page as a guest sees it).

Readers sign up with a **username** (`@name`, unique, what others will find
them by); a name to be called by is optional. `callName(user)`
(`entities/user/types.ts`) gives the name, or else the `@username`.

Where Open Library has nothing (a cover, a description, a book at all),
what readers of alcove gave it is used for everyone: alcove's own catalogue
(`server/src/catalogue`), a description or cover from another reader's copy.

## Structure

Code is grouped by what it's for, and imports only flow downward:
`app → pages → widgets → features → entities → shared`. A slice never
imports another slice of its own layer.

```
src/
  app/            App shell: providers, routes, the box each page scrolls in,
                  LibraryPages (which writers are one, the offline copy, the
                  sheet for marking a book read, a guest's ask to join)
  pages/          One folder per screen; page-only components live here
    landing/        Start page: hero, 3D books, preloader
    auth/           Log in and sign up
    password/       Asking for a reset link, choosing a new password
    welcome/        First steps after signing up: setting up places
    library/        The library's sections, one page for all of them
      views/          Grid, list, search, orders
      universe/       The star chart of books
      places/         Homes and rooms: drawing/, house/, room/, shelf/, cards/
      lists/          Lists: own, shared, saved, Open Library's
      stats/          The almanac and its drawings
      reader/         A reader's page, the reader's own included
    book/           A book's page, editing it; author/ is the author's page
    add-book/       Search the catalogue, pick an edition and cover, add
    import-books/   Bringing books over from Goodreads or StoryGraph
    news/           Writing alcove's news (its team only)
    settings/       Account settings (index on the left, groups on sheets)
    not-found/
    error/          What's shown when something on a page breaks
  widgets/        Larger blocks that several pages share
    library-header/ Header (search, feed, settings, add), the section tabs
    book-form/      The steps of adding or editing a book
    book-cards/     A writer's or a year's books on hover or in a drawer,
                    spans from start to finish
    book-grid/      Grids of covers, the reader's or the catalogue's
    book-order/     How a shelf or a list is ordered
    book-search/    Finding a book among one's own or the catalogue's
    list-pile/      A list drawn as a pile of books
  features/       Self-contained pieces of UI with behaviour of their own
    auth/           Signing in and out (AuthProvider), route guards, a
                    guest's ask to join
    edit-profile/   Editing the reader's page in place: photo, privacy
    places/         Editing homes, rooms, bookcases and shelves; picking one
    move-books/     Moving books between shelves
    lists/          A book's lists
    open-book/      Opening a book with its cover flying to the page
    import-books/   Reading Goodreads and StoryGraph exports, undoing one
    scan-isbn/      The camera reading a barcode
    remove-book/
    mark-reading/   Where the reader is with a book, from any book: the sheet
    book-scene/     3D floating books: model, motion, lighting, canvas textures;
                    the landing's demo books and their covers loading
  entities/       Domain types, API calls, query hooks and small UI
    book/  list/  place/  user/  reader/  news/
                    (user/ also holds who's signed in: useAuth,
                    useUserChange)
  shared/         No knowledge of books or pages
    api/            fetch wrapper and ApiError
    config/         paths.ts: every address in the app, in one place
    theme/          Light/dark theme: provider, toggle, circular reveal
    ui/             The building blocks (below)
    lib/            Helpers: motion, page scrolling, gestures, forms…
  styles/         Global CSS, theme tokens, transitions, the sky, the rooms;
                  contrast.test.ts and sizes.test.ts
```

Import across folders with the `@/` alias (`@/shared/ui/ButtonLink`); use
relative imports inside a folder. Modules with an `index.ts` (`shared/theme`,
`features/*`, `widgets/*`) are imported through it. Files stay small, around
200 lines at most, split by what each part does; a `.tsx` file exports only
components.

## Tests

`npm test` runs them all once (`npm run test:watch` keeps them running):

- **The API** (`server/test`): each file starts the real Express app on a
  free port and talks to it as the browser does, against a MongoDB made in
  memory for the run (`mongodb-memory-server`, started in
  `server/test/globalSetup.ts`). No real database, photo storage, rate limit
  or outside site is touched: Open Library, Wikidata and the rest are
  answered by stubs (`server/test/sites.ts`). `signUp()` in
  `server/test/api.ts` gives a fresh reader and their cookie.
- **The client's plain logic** (`src/**/*.test.ts`): searching your books,
  stats, writers' names, reading spans, imports, ISBNs, plurals, dates.
- **Accessibility** (`src/styles`): every colour pair the app sets text in
  passes WCAG AA contrast in both themes, and no text is set below 12px.

The MongoDB binary is fetched on the first run, not on install
(`config.mongodbMemoryServer` in `package.json`), so deploys stay quick.

Both the client and the server are type-checked in `strict` mode.

## Deploying (Vercel)

The site is static (Vite → `dist/`, served from Vercel's CDN). The API runs as
one serverless function, `api/index.ts`, which wraps the same Express app as
`server/src`; `vercel.json` sends `/api/*` to it and every other path to
`index.html` (but readers', books' and writers' pages, sent to the
function to say what's on them: `server/src/pages`), and gives the static
site the headers Express gives the API
(no sniffing, no framing, the camera for this site alone) and the built
`assets/` a year's cache. The function connects to MongoDB on its first request (running
any data migrations not yet run) and keeps the connection while warm.

Project settings: framework preset **Vite**, defaults for everything else.
Pages opened are counted by Vercel Web Analytics (`<Analytics />` in
`app/RootLayout.tsx`); turn it on in the project's Analytics tab.
The function runs in São Paulo (`regions: ["gru1"]` in `vercel.json`), next
to the Atlas cluster (`sa-east-1`); keep the two together if either moves.
Environment variables: `MONGODB_URI`, `MONGODB_DB`, and optionally
`ADMIN_EMAILS` (who writes alcove's news, comma between),
`OPENLIBRARY_CONTACT`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
and `MAIL_FROM` (mail to readers: a link to set a new password),
`CRON_SECRET` (any long random string: Vercel's
cron sends it to `/api/cron/loans` for the daily loan reminders), and
`VAPID_PUBLIC_KEY` with `VAPID_PRIVATE_KEY` for notifications (made once with `npx web-push generate-vapid-keys`; without
them notifications are off). In MongoDB Atlas, Network Access must allow
`0.0.0.0/0`, since Vercel doesn't have fixed IPs.

Server code imports with `.js` extensions (`./app.js` for `app.ts`), the
standard for Node ESM, so it runs unchanged under tsx, plain Node and Vercel.

## Books and covers

Book details come from [Open Library](https://openlibrary.org): search finds
works, then the reader picks an edition (English, with a cover and ISBN, comes
first). Writers are looked up in Open Library, Wikidata, Wikipedia and
Wikiquote. Answers are cached in the `lookupCache` collection for days, and
requests to Open Library are paced (`lookup/throttle.ts`).

Photos people upload (covers, readers' photos) go to **Vercel Blob**. In
Vercel: Storage → Create → Blob, connect it to the project; that adds
`BLOB_READ_WRITE_TOKEN`. Copy the same token into `server/.env` for local
uploads. Without it the upload button is simply hidden. Photos are shrunk in
the browser before they're sent.

Data on the client goes through TanStack Query (`entities/*/queries.ts`), so
pages show cached data instantly and refresh in the background; changes are
patched into the cache at once and checked with the server after.

## Server

```
server/src/
  index.ts        Connects to MongoDB (openDb), then listens
  app.ts          Express app: security headers, JSON-only writes, routes
  config.ts       Environment variables, validated at startup
  db.ts           Mongo client, collections
  indexes.ts      Each collection's indexes, made as the server connects
  migrations.ts   One-time data changes, each run once and marked in `meta`
  models/         The documents kept: readers, sessions, books, lists,
                  places, follows, activity, likes, news, the catalogue,
                  what's looked up
  auth/           Register, log in, log out, current user; sessions
  account/        Username, name, about, photo, favourites, privacy, email,
                  password; deleting the account
  books/          A reader's books and their copies: list (paged), add, edit,
                  imports and undoing them
  catalogue/      alcove's own catalogue: books readers added that Open
                  Library doesn't have
  places/         The tree of homes, rooms, bookcases and shelves
  lists/          The reader's lists of books, public ones, saved ones
  users/          Other readers: their pages, privacy, follows, the feed,
                  reviews and hearts, books shared among readers
  news/           alcove's own news, written by its team
  push/           Notifications to readers' devices (Web Push)
  lookup/         Open Library, Wikidata, Wikipedia, Wikimedia and
                  Wikiquote, cached (with ratings blended with alcove's,
                  writers' other names, lists)
  uploads/        Photos in Vercel Blob
  mail/           Mail to readers, from alcove's mailbox (SMTP)
  pages/          The app's page for a reader, a book or a writer, saying
                  what's on it, for link cards and search engines; the
                  sitemap
  lib/            Password hashing, tokens, rate limits, validation, error
                  responses, text and collection helpers
```

**Privacy** (`users/privacy.ts`): each part of a reader's page (books,
reading, year, stars, quotes…) is seen by everyone, followers or only them,
and a page is open or asks to be followed. `shown(privacy, standing)` says
what one looking sees; `strangersSee(part)` keeps hidden readers' books out
of what's shared (reviews, ratings, descriptions).

**Feed** (`users/feed.ts`): what readers do is kept as events in `activity`
(`users/activity.ts`, noted where books, follows and hearts change), and
each feed is put together when it's asked for, checking each event against
what its reader lets followers see.

API, all under `/api`. Everything but `/health` and `/auth` needs a
signed-in reader, but what a guest may look at (`GET` only, `lookingAround`
in `server/src/app.ts`): `/lookup` (all but `/writers/same/mine`), readers
found and their pages (`/users/search`, `/users/readers/…`), what readers
wrote of a book (`/users/reviews`), their own books (`/users/books/:id`,
`/users/books-by`) and public lists (`/lists/shared`).

| Method | Path                                  | Body                                      | Returns                                         |
| ------ | ------------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| GET    | `/health`                             |                                           | `{ ok }` if Mongo is up                         |
| POST   | `/auth/register`                      | `{ username, email, password }`           | `{ user }` + cookie                             |
| POST   | `/auth/login`                         | `{ email, password }`                     | `{ user }` + cookie                             |
| POST   | `/auth/logout`                        |                                           | 204, cookie cleared                             |
| GET    | `/auth/me`                            |                                           | `{ user }` or 401                               |
| PATCH  | `/account/username`                   | `{ username }`                            | `{ user }`, or 409 if taken                     |
| PATCH  | `/account/name`                       | `{ name }` (empty clears it)              | `{ user }`                                      |
| PATCH  | `/account/about`                      | `{ about }`                               | `{ user }`                                      |
| PATCH  | `/account/avatar`                     | `{ url }` (uploaded first; none removes)  | `{ user }`                                      |
| PATCH  | `/account/favourites`                 | `{ books: [id] }` (their own, up to 4)    | `{ user }`                                      |
| PATCH  | `/account/goal`                       | `{ year, books }` (null takes it away)    | `{ user }`                                      |
| PATCH  | `/account/privacy`                    | `{ page?, books?, stars?, … }`            | `{ user }`; an opened page lets in all asking   |
| PATCH  | `/account/email`                      | `{ email, password }`                     | `{ user }`                                      |
| PATCH  | `/account/password`                   | `{ currentPassword, newPassword }`        | 204; other devices signed out                   |
| DELETE | `/account`                            | `{ password }`                            | 204, account and everything in it gone          |
| GET    | `/books?after=`                       |                                           | `{ books, nextCursor, total }`, 48 a page       |
| GET    | `/books?reading=reading`              |                                           | The same, only the books being read             |
| POST   | `/books`                              | the book and the reader's copy            | `{ book }`                                      |
| GET    | `/books/by-work/:key`                 |                                           | `{ bookId }`, or null                           |
| GET    | `/books/:id`                          |                                           | `{ book }`                                      |
| PUT    | `/books/:id`                          | the book and the reader's copy            | `{ book }`                                      |
| DELETE | `/books/:id`                          |                                           | 204                                             |
| DELETE | `/books`                              |                                           | `{ deleted }`: every book taken off             |
| POST   | `/books/import`                       | `{ books, importId }` (a batch)           | `{ added, skipped, failed, unfound }`           |
| GET    | `/books/imports/last`                 |                                           | `{ last }`: the latest import, if any           |
| DELETE | `/books/imports/:id`                  |                                           | `{ deleted, unlisted }`: the import undone      |
| GET    | `/places`                             |                                           | `{ homes, counts }`                             |
| PUT    | `/places`                             | `{ homes }` (the whole tree)              | `{ homes, counts, created }`                    |
| GET    | `/lists`                              |                                           | every list, with counts                         |
| POST   | `/lists`                              | `{ name, public? }` (public unless false) | `{ list }` and every list                       |
| PATCH  | `/lists/:id`                          | `{ name?, public?, … }`                   | every list                                      |
| DELETE | `/lists/:id`                          |                                           | every list                                      |
| PATCH  | `/lists/:id/works`                    | `{ add: [work], remove: [key] }`          | every list (catalogue books kept in it)         |
| POST   | `/lists/:id/typed`                    | a book typed in by hand                   | every list, and the book's key                  |
| PUT    | `/lists/typed/:key`                   | the book typed in, changed                | every list                                      |
| POST   | `/lists/want-to-read/import`          | `{ books, importId }`                     | how many went in                                |
| GET    | `/lists/shared?q=`                    |                                           | `{ lists }`: other readers' public ones         |
| GET    | `/lists/shared/:id`                   |                                           | `{ list }`: a public list and its books         |
| GET    | `/lists/saved`                        |                                           | `{ saved }`: other readers' lists kept          |
| PUT    | `/lists/saved`                        | `{ kind, ref, name, books, works }`       | `{ saved }`                                     |
| DELETE | `/lists/saved?kind=&ref=`             |                                           | `{ saved }`                                     |
| GET    | `/lookup/search?q=`                   | title, author or ISBN                     | `{ results, isbnEdition, ours }`                |
| GET    | `/lookup/authors?q=`                  |                                           | `{ authors }`, writers by name                  |
| GET    | `/lookup/works/:key/editions`         |                                           | `{ editions }`, best first                      |
| GET    | `/lookup/works/:key/summary`          |                                           | `{ work }`: title, authors, cover               |
| GET    | `/lookup/works/:key`                  |                                           | `{ description, genres, from?, readersCover? }` |
| GET    | `/lookup/works/:key/ratings`          |                                           | `{ ratings }`, Open Library's and alcove's      |
| GET    | `/lookup/works/:key/author`           |                                           | `{ author, moreNames }`                         |
| GET    | `/lookup/works/:key/lists`            |                                           | lists on Open Library it's in                   |
| GET    | `/lookup/works/:key/featured`         |                                           | the lists every reader sees it's in             |
| GET    | `/lookup/works/:key/similar`          |                                           | books to read next                              |
| GET    | `/lookup/writer?name=`                |                                           | `{ author, moreNames }`, by name alone          |
| GET    | `/lookup/writer/quotes?name=`         |                                           | `{ quotes, source }` from Wikiquote             |
| GET    | `/lookup/writers/same/mine`           |                                           | `{ groups }`: the reader's writers known as one |
| GET    | `/lookup/writers/same?names=`         | names, one to a line                      | `{ groups }`                                    |
| GET    | `/lookup/authors/:key/works`          |                                           | `{ works }`, the reader's own marked            |
| GET    | `/lookup/work-titles?titles=`         |                                           | `{ titles }` in every language                  |
| GET    | `/lookup/averages?works=`             |                                           | `{ averages }`, for ordering a list             |
| GET    | `/lookup/featured`                    |                                           | `{ lists }`: those every reader sees            |
| GET    | `/lookup/featured/:id`                |                                           | `{ list }`: one, with its books                 |
| GET    | `/lookup/lists?q=`                    |                                           | `{ lists }`: readers' lists on Open Library     |
| GET    | `/lookup/lists/:owner/:id/check`      |                                           | `{ books }`: 0 if it can't be shown             |
| GET    | `/lookup/lists/:owner/:id?page=`      |                                           | `{ list }`: 40 of its books, `books`, `more`    |
| GET    | `/lookup/quotes?title=&author=`       |                                           | `{ quotes, source }` from Wikiquote             |
| GET    | `/users/search?q=`                    | `@username` or name                       | `{ readers }`                                   |
| GET    | `/users/readers/:username`            |                                           | `{ reader }`: their page, as far as it's shown  |
| POST   | `/users/readers/:username/follow`     |                                           | `{ follow }`: `following` or `asked`            |
| DELETE | `/users/readers/:username/follow`     |                                           | `{ follow: 'none' }`                            |
| GET    | `/users/readers/:username/followers`  |                                           | `{ readers }` (also `/following`)               |
| GET    | `/users/asking`                       |                                           | `{ readers }` asking to follow                  |
| POST   | `/users/asking/:username`             | `{ yes }`                                 | 204: let in or turned away                      |
| GET    | `/users/books/:id`                    |                                           | `{ work }`: another reader's uncatalogued book  |
| GET    | `/users/books-by?name=`               |                                           | `{ works }`: a writer's books among readers     |
| GET    | `/users/reviews?work=&title=&author=` |                                           | `{ reviews }`, the most liked first             |
| POST   | `/users/reviews/:id/like`             |                                           | 204 (DELETE takes the heart back)               |
| GET    | `/users/reviews/:id/hearts`           |                                           | who liked the reader's own review               |
| GET    | `/users/feed`                         |                                           | `{ items, unread }`                             |
| POST   | `/users/feed/seen`                    |                                           | 204: nothing in the feed new any more           |
| GET    | `/news`                               |                                           | `{ news }`                                      |
| POST   | `/news`                               | `{ title, body, link? }` (team only)      | `{ news }`                                      |
| PUT    | `/news/:id`                           | `{ title, body, link? }` (team only)      | `{ news }`                                      |
| DELETE | `/news/:id`                           | (team only)                               | 204                                             |
| GET    | `/books/export`                       |                                           | every book as a CSV file                        |
| GET    | `/cron/loans`                         | (Vercel's cron, with `CRON_SECRET`)       | `{ reminded }`: today's loan reminders sent     |
| GET    | `/push/key`                           |                                           | `{ key }` devices subscribe by, or null         |
| POST   | `/push/devices`                       | the device's push subscription            | 204: this device told what's for the reader     |
| DELETE | `/push/devices`                       | `{ endpoint }`                            | 204: no longer                                  |
| GET    | `/uploads/status`                     |                                           | `{ enabled }`                                   |
| POST   | `/uploads/cover`                      | `{ image }` (data URL)                    | `{ url }`                                       |
| POST   | `/uploads/cover/fetch`                | `{ url }`                                 | the picture, for the browser to shrink          |
| POST   | `/uploads/cover/discard`              | `{ url }`                                 | 204                                             |

Errors look like `{ error: { code, message, fields? } }`; `fields` maps form
fields to messages.

Sessions are random tokens in an httpOnly, SameSite=Lax cookie (Secure in
production), kept for 30 days and extended while in use. Mongo stores only a
SHA-256 of each token and expires old ones itself. Passwords are hashed with
scrypt. Writes must be JSON, which together with SameSite blocks cross-site form
posts, and login/register allow 20 tries per 15 minutes per IP.

In development Vite proxies `/api` to the API, so the browser sees one origin.

On the client, `shared/api/http.ts` wraps fetch (`requestField` for an
answer that wraps what's wanted in one field, like `{ lists }`),
`entities/*/api.ts` have the calls and `entities/*/queries.ts` the TanStack
Query hooks. `entities/user` holds `useAuth()` and `useUserChange()`, and
`features/auth` holds `AuthProvider`, the route guards (`RequireAuth`,
`GuestOnly`) used in `app/router.tsx`, and for guests the ask to join
(`JoinHost`, `useMembersOnly`) that comes back to the page once they're in
(`useComeBack`). What asks only for a reader's own
things waits for one to be signed in (`useSignedIn`, `shared/lib/session`).

## Theme and accessibility

Colours are CSS variables in `src/styles/theme.css`, with a light palette on
`:root` ("warm paper") and a dark one on `:root[data-theme='dark']`
("lamplight"). They're mapped to Tailwind colours, so components use
`text-ink`, `bg-surface/80`, `border-line` and never hard-code hex values.
Other helpers there: `bg-paper` (page backdrop), `text-glow` (readable over
busy art), `aged-paper`.

- **Contrast**: text colours (`ink`, `ink-soft`, `muted`, `accent`, `danger`…)
  pass WCAG AA on the backgrounds they're used on, in both themes. Text is
  never made fainter with opacity; pick a softer token instead.
- **Sizes**: type is set in `rem`, so it follows the browser's text size, and
  nothing goes below 12px (`text-xs`). `sizes.test.ts` fails on any smaller
  `text-[…]`.
- **Motion**: `prefers-reduced-motion` stills transitions and animations
  across the app.
- What only shows as a picture (stars, a heart, a cover) has words for screen
  readers, and everything a pointer can do the keyboard can too (Alt+arrows
  to reorder).

An inline script in `index.html` picks the theme before first paint (the
saved choice, else the device's). `ThemeProvider` takes over from there:
`useTheme()` gives `{ theme, choice, choose(choice, origin), toggleTheme }`,
where a choice is `light`, `dark` or `system` (following the device as it
changes). The new palette grows out of `origin` in a soft-edged circle
(`shared/theme/circularReveal.ts`). `data-palette='light' | 'dark'` puts one
palette on a single element whatever the page's, as the previews in settings
do.

## Motion

- **Between pages**: View Transitions (`shared/lib/pageTransition.ts`,
  `styles/transitions*.css`): `onward` turns the page under the pinned header
  and tabs, `swap` fades in place, `back` is the curtain home. Each page
  scrolls in a box of its own (`app/PageScroll`, `shared/lib/pageScroll.ts`),
  so a page turn never jumps. Between the library's tabs, Lists and Places
  turn like pages; My books and Stats drop a sheet while they load.
- **Within a page**: GSAP (`shared/lib/gsap.ts`) for anything choreographed,
  like books moving between shelves (`features/move-books/useBookMoves.ts`)
  or a cover flying to its book's page (`features/open-book`);
  `inViewTransition(kind, update)` (`shared/lib/pageTransition.ts`) for a
  change in place as a View Transition, as the theme's reveal does.
- **Nothing jumps or blinks**: what comes and goes fades or folds
  (`Collapse`, `SmoothHeight`, `Fold`), anything floating keeps its room, and
  nothing pulses or blinks to draw the eye.

## Building blocks

Reach for these (`src/shared/ui`, `src/shared/lib`) before writing new markup
or logic:

- **Page top**: `<BackLink to=… returns />`, then `<Eyebrow>`, `<PageTitle>`,
  `<Lead>` from `PageHeading`. Each takes `rise={ms}` for the fade-up
  entrance; `<Rise delay={ms}>` gives anything else the same entrance, and
  `PageHeading` sets all three at once. `InnerPage` is a whole page one step
  in from the library; `TitledSection` and `ScaleHeading` head a part of one.
  `ShareButton` hands on a page anyone may open (a book, a writer, a list;
  `useShare` under it).
  `SiteFooter` ends the start page and the library's pages but the shelves
  (alcove's name, who made it, LinkedIn, GitHub, mail).
  `MessagePage` is a page that only says something (not found, an error);
  `AuthColumn` the column of the sign-in and password pages.
- **Surfaces** (`surfaces.ts`): `floatingClass` / `capsuleClass` for controls
  over the content, `raisedClass` for menus, `sheetClass` for big frosted
  sheets, `paperClass`, `outlineCardClass`, `pageWidthClass`.
- **Buttons**: `<Button>` and `<ButtonLink>` with `variant` `primary`,
  `secondary`, `pill`, `solidPill` or `danger`; `IconButton`; `MoreToggle`;
  `ChoiceCapsule` (`stretch` to fill its row), `ChoiceToggle`, `TogglePills`
  and `choiceClass` for choices; `textLinkClass` for words in a line of text
  that lead somewhere. `FloatingBar` with `BarPill` and `BarAction` for the
  bar along the bottom while books are picked.
- **Over the page**: `Modal` (built on `<dialog>`, moved with GSAP:
  `motion` `rise`, `sheet` or `slide`; from below on a phone, pulled back
  down by its top, `usePullDown`), `ConfirmDialog`, `Drawer`
  (slides in from the right, or the bottom on a phone), `Popover` and
  `PopoverSearch`, `MenuPopover` (with `usePopoverMenu` from `shared/lib` for
  its button),
  `Tooltip`.
- **Forms**: `useForm(initial, submit)` from `shared/lib/useForm` gives field
  props, server errors per field, a general error and a short "saved" state.
  Fields: `TextField` (`leading` for a fixed start, like `@`),
  `PasswordField`, `TextArea` (`short` to start one line high), `Select`,
  `DateField`, `FormError` (`SectionError` for a part that didn't load),
  `InlineEntryRow` for naming something new in place; `Collapse` to reveal
  extra ones, `useFoldAway` to fold one away before it goes.
  `errorText(err, fallback)` turns a failure into words.
- **Readers and books**: `Avatar` (`sm`, `md`…), `Portrait`, `Stars`,
  `StarRating`; `BookCover`, `BookLine` and `ReadersRating` in
  `entities/book/ui`; `ReaderLine` in `entities/user/ui`.
- **Gestures and layout** (`shared/lib`): `useDragOrder` (reordering by
  drag, long press on touch, Alt+arrows, items sliding into place),
  `usePanZoom` (dragging and pinching, as the sky and the photo cropper do),
  `useMasonry`, `useMeasured`, `useLongPress`, `useSwipeAway`, `useTapAway`.
- **Remembering and typing**: `readOwn` / `storeOwn` (`shared/lib/storage`)
  and `useOwnChoice` (`shared/lib/useOwnChoice`) keep a reader's choice on
  this device; `useTypedQuery`
  waits for the typing to settle before searching.
- **Moving between pages**: `TransitionLink` / `ButtonLink` /
  `useTransitionNavigate`; `useGoBack(fallback)` goes back the way the reader
  came. Addresses only from `shared/config/paths.ts`. To end a session and go
  home, `useLeaveForHome()` from `features/auth`.
- **Words**: `plural` / `counted` from `shared/lib/plural`; dates from
  `shared/lib/dates`; `<Typewriter>` for text that changes in place.
- **Writers**: `writerKey(name)` and `namesWriter` (`entities/book/writers.ts`)
  tell whether two names are one writer; a list worked out from them should
  depend on `useWritersKnown()`, so it's redrawn when alcove learns two names
  are the same person. `inCatalogue`, `isTyped` and `isReadersOwn`
  (`shared/lib/workKeys`) tell from a work's key where the work is from.
- **Drawings**: `HatchPattern` (`shared/ui/drawing`) is the hatch an
  architect's section fills the ground and what's cut through with.

## Adding a page

Create `src/pages/<name>/<Name>Page.tsx`, add it to `src/app/router.tsx`
(under `LibraryPages`: inside `RequireAuth` if it's a reader's own, beside
it if a guest may look at it too) with its address in
`shared/config/paths.ts`, name its tab (`usePageTitle`), start it with
`InnerPage` or `LibraryHeader`, and build it from `shared/ui`. Anything
another page will need too goes down to `widgets/`, `features/`, `entities/`
or `shared/`, not into the page folder.
