import { useState } from 'react';

export default function InlineEditor({ value, onSave }) {
  const [draft, setDraft] = useState(null);
  if (draft === null)
    return (
      <button
        type="button"
        className="font-bold"
        aria-label={`Rename ${value}`}
        onClick={() => setDraft(value)}
      >
        {value}
      </button>
    );
  const done = () => {
    if (draft.trim()) onSave(draft.trim());
    setDraft(null);
  };
  return (
    <input
      aria-label="Day name"
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={done}
      onKeyDown={(e) => {
        if (e.key === 'Enter') done();
        if (e.key === 'Escape') setDraft(null);
      }}
    />
  );
}
