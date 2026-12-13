import { delay, http, HttpResponse } from 'msw';

let fault = 'none';
export const setFault = (value) => {
  fault = value;
};

const read = () => JSON.parse(localStorage.getItem('mock-server') ?? '{}');
const store = (db) => localStorage.setItem('mock-server', JSON.stringify(db));

export const handlers = [
  http.put('/api/sync', async ({ request }) => {
    const { changes } = await request.json();
    await delay(800);
    if (fault === '500') return HttpResponse.json({}, { status: 500 });
    const db = read();
    if (fault === '409') {
      const c = changes.find((x) => x.before);
      if (c) {
        const old = db[c.id] ?? c.before;
        db[c.id] = { ...old, title: `${old.title} (server)`, version: old.version + 1 };
        store(db);
        fault = 'none';
      }
    }
    const conflicts = changes
      .filter((c) => db[c.id] && db[c.id].version !== c.before?.version)
      .map((c) => ({ kind: c.kind, id: c.id, server: db[c.id] }));
    if (conflicts.length) return HttpResponse.json({ conflicts }, { status: 409 });
    changes.forEach((c) => {
      if (c.after) db[c.id] = c.after;
      else delete db[c.id];
    });
    store(db);
    return HttpResponse.json({ ok: true });
  }),
];
