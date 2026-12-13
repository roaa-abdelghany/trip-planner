import { useTrip } from '../context/TripProvider';
import { money, totals } from '../utils/helpers';

export default function Header({ currency, setCurrency, theme, setTheme }) {
  const { present, dispatch } = useTrip();
  const list = present.days
    .filter((d) => !d.archived)
    .flatMap((d) => d.activityIds.map((id) => present.activities[id]));
  const { cost } = totals(list);
  return (
    <header className="flex flex-wrap items-center gap-4 p-4">
      <h1 className="text-2xl font-bold">Trip Planner</h1>
      <p>
        {list.length} activities, {money(cost, currency)} of {money(present.budget, currency)}
      </p>
      <p role="alert" className="font-semibold text-red-800 dark:text-red-300">
        {cost > present.budget ? 'Over budget' : ''}
      </p>
      <label>
        Budget (L.E.){' '}
        <input
          type="number"
          min="0"
          className="w-28"
          value={present.budget}
          onChange={(e) => dispatch({ type: 'SET_BUDGET', budget: Number(e.target.value) })}
        />
      </label>
      <select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
        <option>L.E.</option>
        <option>USD</option>
        <option>EUR</option>
      </select>
      <button type="button" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        {theme === 'dark' ? 'Light theme' : 'Dark theme'}
      </button>
    </header>
  );
}
