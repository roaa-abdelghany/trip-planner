/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import { memo, useMemo, useState } from 'react';
import ActivityCard from './ActivityCard';
import InlineEditor from './InlineEditor';
import { money, time, totals } from '../utils/helpers';

const ROW = 152; // card height (144px) + gap
const SHOWN = 10;

function DayColumn({ day, all, visible, days, currency, onRename, onArchive, onAdd, ...card }) {
  const [over, setOver] = useState(false);
  const [scroll, setScroll] = useState(0);
  const virtual = visible.length > 30;
  const start = virtual ? Math.max(0, Math.min(Math.floor(scroll / ROW) - 2, visible.length - SHOWN)) : 0;
  const rows = virtual ? visible.slice(start, start + SHOWN) : visible;
  const space = virtual
    ? { paddingTop: start * ROW, paddingBottom: (visible.length - start - rows.length) * ROW }
    : undefined;
  const sum = useMemo(() => totals(all), [all]);
  return (
    <section
      aria-label={day.title}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        card.onMove(e.dataTransfer.getData('text/plain'), day.id);
      }}
      onDropCapture={() => setOver(false)}
      className={`w-72 shrink-0 rounded-xl p-3 ${over ? 'bg-teal-200 dark:bg-teal-900' : 'bg-teal-100 dark:bg-slate-700'}`}
    >
      <InlineEditor value={day.title} onSave={(title) => onRename(day.id, title)} />
      <p className="text-sm">
        {time(sum.duration)}, {money(sum.cost, currency)}
      </p>
      {sum.duration > 720 && (
        <p role="alert" className="font-semibold text-red-800 dark:text-red-300">
          ⚠ Overpacked Day
        </p>
      )}
      <div className="my-2 flex gap-2">
        <button type="button" onClick={() => onAdd(day.id)}>
          Add activity
        </button>
        <button type="button" onClick={() => onArchive(day)}>
          Archive
        </button>
      </div>
      <div
        className={virtual ? 'h-[600px] overflow-y-auto' : ''}
        onScroll={(e) => setScroll(e.currentTarget.scrollTop)}
      >
        <ul className="grid gap-2" style={space}>
          {rows.map((a) => (
            <ActivityCard
              key={a.id}
              fixed={virtual}
              activity={a}
              dayId={day.id}
              days={days}
              currency={currency}
              {...card}
            />
          ))}
        </ul>
      </div>
      {!visible.length && (
        <p className="p-3 text-sm">
          {all.length ? 'No matches. Clear the filters.' : 'Add or drop an activity here.'}
        </p>
      )}
    </section>
  );
}

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
// skip a column when its own cards and other props are unchanged
export default memo(DayColumn, (prev, next) =>
  Object.keys(next).every((k) =>
    k === 'all' || k === 'visible' ? same(prev[k], next[k]) : prev[k] === next[k],
  ),
);
