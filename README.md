# Smart Trip & Itinerary Planner

## Setup
    npm install
    npm run dev
Other scripts: `npm run lint`, `npm run build`, `npm run preview`.

## Seeding 500+ activities
Click **Add 500 sample activities** in the toolbar. It adds 520 activities across the open days.

## Architecture and trade-offs
**Components.** `App` owns view preferences and URL filters. `TripProvider` owns trip data and syncing. `ItineraryBoard` owns dialogs and card actions, and renders one `DayColumn` per open day, each rendering `ActivityCard`s.

**State.** A reducer used through Context holds the current trip, undo and redo stacks (50 steps of past states) and an outbox of unsent changes. Snapshots share unchanged objects, so history stays cheap. Totals are derived with `useMemo` rather than stored, so they cannot drift from the cards. Context is simple, but every consumer re-renders on a change; memoized columns and cards limit the cost.

**URL.** Search text and tag are read from `URLSearchParams` on first render and written back with `replaceState`. This keeps links shareable without filling browser history, and filtering never changes stored data.

**Optimistic updates.** The screen changes immediately. The reducer compares the old and new snapshots and queues the changed records as one transaction, which is saved with the trip. Requests are sent one at a time. On HTTP 500, the failed transaction and any later ones touching the same records are reverted, and undo history is cleared so rejected data cannot return.

**Conflicts.** The mock server compares the stored version with the version the change started from. A mismatch returns 409 and the user chooses a version. Changes with matching versions are accepted as they arrive.

**Performance.** `ActivityDetailModal` and `ConflictModal` are lazy-loaded. Columns with more than 30 visible cards render only 10, using fixed-height rows. This is small and dependency-free, but long card text must scroll inside the card.

**Limits.** The server is simulated in the browser, so there is no real multi-user collaboration. The budget and preferences are not synced. Trip data loads from localStorage, but the app's files are not cached for reloading without a network.

## Debugging challenge
TODO: describe one real bug you hit and how you fixed it.
