export async function sendChange(op) {
  const res = await fetch('/api/sync', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(op),
  });
  return { status: res.status, body: await res.json() };
}
