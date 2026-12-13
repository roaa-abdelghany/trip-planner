# Performance analysis (1,042 activities)

Measured with React Profiler on the development build.

**Observations.** In the edit recording, one commit took 2 ms in ItineraryBoard,
and all four DayColumns were skipped. In the second recording, a commit
re-rendered only one DayColumn (about 1.6 ms) while the other three were skipped.
Workspace renders in that recording took between 2.6 and 10.5 ms.

**Bottlenecks.** The most expensive updates start high in the tree. When
Workspace or TripProvider renders, Header, Toolbar and ItineraryBoard render
too. Header also recalculates the total cost over every activity, and the board
filters every card again.

**Optimizations.** DayColumn uses React.memo with a comparison of its card
lists, so a column is skipped when its cards have not changed. ActivityCard is
memoized, and callbacks are stabilized with useCallback. Columns with more than
30 cards render only 10, which keeps the number of DOM nodes small. The two
modals are lazy-loaded.

**Possible improvements.** Memoizing the header totals and debouncing the search
input would reduce the work done while typing.