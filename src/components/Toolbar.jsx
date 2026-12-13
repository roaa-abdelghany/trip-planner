import { useTrip } from '../context/TripProvider';

export default function Toolbar({ query, tag, setQuery, setTag }) {
  const { past, future, dispatch } = useTrip();
  return (
    <div className="flex flex-wrap gap-2 px-4">
      <input
        type="search"
        aria-label="Search activities"
        placeholder="Search activities"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <select aria-label="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)}>
        <option value="">All tags</option>
        <option>Transit</option>
        <option>Food</option>
        <option>Sightseeing</option>
        <option>Hotel</option>
      </select>
      <button type="button" disabled={!past.length} onClick={() => dispatch({ type: 'UNDO' })}>
        Undo
      </button>
      <button type="button" disabled={!future.length} onClick={() => dispatch({ type: 'REDO' })}>
        Redo
      </button>
      <button type="button" onClick={() => dispatch({ type: 'SEED' })}>
        Add 500 sample activities
      </button>
      <p aria-live="polite" className="sr-only">
        {query || tag ? `Filtering by ${tag} ${query}` : 'No filters'}
      </p>
    </div>
  );
}
