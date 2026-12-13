/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-static-element-interactions */
import { memo } from 'react';
import { money, time } from '../utils/helpers';

function ActivityCard({ activity, dayId, days, currency, onEdit, onMove, onDelete, fixed }) {
  const { id, title, duration, cost, tags } = activity;
  return (
    <li
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', id)}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onMove(e.dataTransfer.getData('text/plain'), dayId, id);
      }}
      className={`${fixed ? 'h-36 overflow-y-auto' : ''} rounded-lg border-l-4 border-teal-700 bg-white p-3 dark:bg-slate-800`}
    >
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm">
        {time(duration)}, {money(cost, currency)}
      </p>
      <p className="text-sm">{tags.join(', ')}</p>
      <div className="mt-2 flex flex-wrap gap-1 text-sm">
        <button type="button" onClick={() => onEdit(id)} aria-label={`View or edit ${title}`}>
          Edit
        </button>
        <button type="button" onClick={() => onDelete(id)} aria-label={`Delete ${title}`}>
          Delete
        </button>
        <select
          aria-label={`Move ${title} to day`}
          value={dayId}
          onChange={(e) => onMove(id, e.target.value)}
        >
          {days.map((d) => (
            <option key={d.id} value={d.id}>
              {d.title}
            </option>
          ))}
        </select>
      </div>
    </li>
  );
}
export default memo(ActivityCard);
