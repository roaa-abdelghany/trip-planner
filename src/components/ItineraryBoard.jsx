import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import DayColumn from './DayColumn';
import ConfirmDialog from './ConfirmDialog';
import { useTrip } from '../context/TripProvider';
import { matches } from '../utils/helpers';

const ActivityDetailModal = lazy(() => import('./ActivityDetailModal'));

export default function ItineraryBoard({ query, tag, currency }) {
  const { present, dispatch } = useTrip();
  const [editing, setEditing] = useState(null); // { id } or { dayId }
  const [confirm, setConfirm] = useState(null);
  const [notice, setNotice] = useState('');
  const days = useMemo(() => present.days.filter((d) => !d.archived), [present.days]);

  const onEdit = useCallback((id) => setEditing({ id }), []);
  const onAdd = useCallback((dayId) => setEditing({ dayId }), []);
  const onMove = useCallback(
    (id, dayId, beforeId) => {
      dispatch({ type: 'MOVE', id, dayId, beforeId });
      setNotice('Activity moved');
    },
    [dispatch],
  );
  const onDelete = useCallback(
    (id) => setConfirm({ message: 'Delete this activity?', action: { type: 'DELETE_ACTIVITY', id } }),
    [],
  );
  const onRename = useCallback((id, title) => dispatch({ type: 'RENAME_DAY', id, title }), [dispatch]);
  const onArchive = useCallback(
    (day) => setConfirm({ message: `Archive ${day.title}?`, action: { type: 'ARCHIVE_DAY', id: day.id } }),
    [],
  );

  const firstDay = days[0]?.id;
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, dialog')) return;
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (mod && key === 'z') dispatch({ type: 'UNDO' });
      else if (mod && key === 'y') dispatch({ type: 'REDO' });
      else if ((mod && key === 'n') || (e.altKey && e.code === 'KeyN')) {
        if (firstDay) onAdd(firstDay);
      } else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch, firstDay, onAdd]);

  return (
    <main className="flex items-start gap-4 overflow-x-auto p-4">
      <p aria-live="polite" className="sr-only">
        {notice}
      </p>
      {days.map((day) => {
        const all = day.activityIds.map((id) => present.activities[id]);
        return (
          <DayColumn
            key={day.id}
            day={day}
            days={days}
            currency={currency}
            all={all}
            visible={all.filter((a) => matches(a, query, tag))}
            {...{ onEdit, onAdd, onMove, onDelete, onRename, onArchive }}
          />
        );
      })}
      {!days.length && <p>No days yet. Add one above.</p>}
      <button type="button" onClick={() => dispatch({ type: 'ADD_DAY', title: `Day ${days.length}` })}>
        Add day
      </button>
      {editing && (
        <Suspense fallback={<p role="status">Loading activity form…</p>}>
          <ActivityDetailModal
            activity={present.activities[editing.id]}
            onSave={(activity) => dispatch({ type: 'SAVE_ACTIVITY', activity, dayId: editing.dayId })}
            onClose={() => setEditing(null)}
          />
        </Suspense>
      )}
      {confirm && (
        <ConfirmDialog
          message={confirm.message}
          onConfirm={() => dispatch(confirm.action)}
          onClose={() => setConfirm(null)}
        />
      )}
    </main>
  );
}
