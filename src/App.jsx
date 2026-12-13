import { useEffect, useState } from 'react';
import TripProvider, { useTrip } from './context/TripProvider';
import ErrorBoundary from './components/ErrorBoundary';
import Header from './components/Header';
import Toolbar from './components/Toolbar';
import ItineraryBoard from './components/ItineraryBoard';

const param = (k) => new URLSearchParams(window.location.search).get(k) ?? '';
const pref = (k, fallback) => {
  try {
    return localStorage.getItem(k) ?? fallback;
  } catch {
    return fallback;
  }
};

function Workspace() {
  const { ready } = useTrip();
  const [query, setQuery] = useState(() => param('q'));
  const [tag, setTag] = useState(() => param('tag'));
  const [currency, setCurrency] = useState(() => pref('currency', 'L.E.'));
  const [theme, setTheme] = useState(() => pref('theme', 'light'));

  useEffect(() => {
    const url = new URL(window.location.href);
    [
      ['q', query],
      ['tag', tag],
    ].forEach(([k, v]) => (v ? url.searchParams.set(k, v) : url.searchParams.delete(k)));
    window.history.replaceState(null, '', url);
  }, [query, tag]);

  useEffect(() => {
    const sync = () => {
      setQuery(param('q'));
      setTag(param('tag'));
    };
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('theme', theme);
      localStorage.setItem('currency', currency);
    } catch {
      /* storage blocked */
    }
  }, [theme, currency]);

  if (!ready)
    return (
      <p role="status" className="m-4 h-40 animate-pulse rounded-xl bg-slate-200 p-4 dark:bg-slate-700">
        Loading your trip…
      </p>
    );
  return (
    <>
      <Header {...{ currency, setCurrency, theme, setTheme }} />
      <Toolbar {...{ query, tag, setQuery, setTag }} />
      <ItineraryBoard {...{ query, tag, currency }} />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <TripProvider>
        <Workspace />
      </TripProvider>
    </ErrorBoundary>
  );
}
