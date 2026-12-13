export function validateActivity({ title, duration, cost }) {
  if (!title.trim()) return 'Enter a title.';
  if (!(Number(duration) >= 0)) return 'Duration must be 0 or more.';
  if (!(Number(cost) >= 0)) return 'Cost must be 0 or more.';
  return '';
}
