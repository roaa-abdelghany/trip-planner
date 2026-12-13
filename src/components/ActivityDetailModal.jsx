import { useState } from 'react';
import { Modal } from './ConfirmDialog';
import { validateActivity } from '../utils/validators';

const empty = { title: '', notes: '', duration: 60, cost: 0, tags: [] };
const TAGS = ['Transit', 'Food', 'Sightseeing', 'Hotel'];

export default function ActivityDetailModal({ activity, onSave, onClose }) {
  const [form, setForm] = useState(activity ?? empty);
  const [error, setError] = useState('');
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const toggle = (t) =>
    setForm({ ...form, tags: form.tags.includes(t) ? form.tags.filter((x) => x !== t) : [...form.tags, t] });
  const save = () => {
    const problem = validateActivity(form);
    if (problem) return setError(problem);
    onSave({ ...form, duration: Number(form.duration), cost: Number(form.cost) });
    return onClose();
  };
  return (
    <Modal label={activity ? 'Activity details' : 'New activity'} onClose={onClose}>
      <div className="grid gap-3">
        <label className="grid">
          Title
          <input value={form.title} onChange={set('title')} />
        </label>
        <label className="grid">
          Notes
          <textarea value={form.notes} onChange={set('notes')} />
        </label>
        <label className="grid">
          Duration (minutes)
          <input type="number" min="0" value={form.duration} onChange={set('duration')} />
        </label>
        <label className="grid">
          Cost (L.E.)
          <input type="number" min="0" value={form.cost} onChange={set('cost')} />
        </label>
        <fieldset className="flex flex-wrap gap-3">
          <legend>Tags</legend>
          {TAGS.map((t) => (
            <label key={t}>
              <input type="checkbox" checked={form.tags.includes(t)} onChange={() => toggle(t)} /> {t}
            </label>
          ))}
        </fieldset>
        <p role="alert" className="text-red-700 dark:text-red-300">
          {error}
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button type="button" onClick={save}>
            Save activity
          </button>
        </div>
      </div>
    </Modal>
  );
}
