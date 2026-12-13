/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import { useMemo, useState } from 'react';
import ActivityCard from './ActivityCard';
import InlineEditor from './InlineEditor';
import { money, time, totals } from '../utils/helpers';

export default function DayColumn({ day, all, visible, days, currency, onRename, onArchive, onAdd, ...card }) {
  const [over, setOver] = useState(false);
  const sum = useMemo(() => totals(all), [all]);
  return (
    <section
      aria-label={day.title}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); card.onMove(e.dataTransfer.getData('text/plain'), day.id); }}
      onDropCapture={() => setOver(false)}
      className={`w-72 shrink-0 rounded-xl p-3 ${over ? 'bg-teal-200 dark:bg-teal-900' : 'bg-teal-100 dark:bg-slate-700'}`}
    >
      <InlineEditor value={day.title} onSave={(title) => onRename(day.id, title)} />
      <p className="text-sm">{time(sum.duration)}, {money(sum.cost, currency)}</p>
      {sum.duration > 720 && <p role="alert" className="font-semibold text-red-800 dark:text-red-300">⚠ Overpacked Day</p>}
      <div className="my-2 flex gap-2">
        <button type="button" onClick={() => onAdd(day.id)}>Add activity</button>
        <button type="button" onClick={() => onArchive(day)}>Archive</button>
      </div>
      <ul className="grid gap-2">
        {visible.map((a) => <ActivityCard key={a.id} activity={a} dayId={day.id} days={days} currency={currency} {...card} />)}
      </ul>
      {!visible.length && <p className="p-3 text-sm">{all.length ? 'No matches. Clear the filters.' : 'Add or drop an activity here.'}</p>}
    </section>
  );
}
