import { useEffect } from 'react';

export default function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return undefined;
    const id = setTimeout(onDone, 5000);
    return () => clearTimeout(id);
  }, [message, onDone]);
  return (
    <p role="status" className="fixed right-4 bottom-4">
      {message && <span className="block rounded-lg bg-slate-900 p-3 text-white">{message}</span>}
    </p>
  );
}
