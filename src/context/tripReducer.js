const meta = (old) => ({ version: (old?.version ?? 0) + 1, lastModifiedAt: Date.now() });
export const newDay = (title) => ({
  id: crypto.randomUUID(),
  title,
  archived: false,
  activityIds: [],
  ...meta(),
});

export const initialState = {
  past: [],
  future: [],
  outbox: [],
  present: { budget: 10000, days: [newDay('Unscheduled Ideas'), newDay('Day 1: Arrival')], activities: {} },
};

const mapDay = (s, id, fn) => ({
  ...s,
  days: s.days.map((d) => (d.id === id ? { ...fn(d), ...meta(d) } : d)),
});

function change(s, a) {
  switch (a.type) {
    case 'SEED': {
      const activities = { ...s.activities };
      const tags = ['Transit', 'Food', 'Sightseeing', 'Hotel'];
      const names = ['Metro ride', 'Lunch', 'Museum visit', 'Hotel check-in'];
      const added = Array.from({ length: 520 }, (_, i) => {
        const id = crypto.randomUUID();
        activities[id] = {
          id,
          title: `${names[i % 4]} ${i + 1}`,
          notes: 'Sample activity',
          duration: 30 + (i % 4) * 15,
          cost: 20 + (i % 10) * 15,
          tags: [tags[i % 4]],
          ...meta(),
        };
        return id;
      });
      const open = s.days.filter((d) => !d.archived).map((d) => d.id);
      return {
        ...s,
        activities,
        days: s.days.map((d) =>
          !open.includes(d.id)
            ? d
            : {
                ...d,
                ...meta(d),
                activityIds: [...d.activityIds, ...added.filter((_, i) => open[i % open.length] === d.id)],
              },
        ),
      };
    }
    case 'SET_BUDGET':
      return { ...s, budget: a.budget };
    case 'ADD_DAY':
      return { ...s, days: [...s.days, newDay(a.title)] };
    case 'RENAME_DAY':
      return mapDay(s, a.id, (d) => ({ ...d, title: a.title }));
    case 'ARCHIVE_DAY':
      return mapDay(s, a.id, (d) => ({ ...d, archived: true }));
    case 'SAVE_ACTIVITY': {
      const id = a.activity.id ?? crypto.randomUUID();
      const old = s.activities[id];
      const next = { ...s, activities: { ...s.activities, [id]: { ...a.activity, id, ...meta(old) } } };
      return old ? next : mapDay(next, a.dayId, (d) => ({ ...d, activityIds: [...d.activityIds, id] }));
    }
    case 'DELETE_ACTIVITY': {
      const activities = { ...s.activities };
      delete activities[a.id];
      return {
        ...s,
        activities,
        days: s.days.map((d) =>
          d.activityIds.includes(a.id)
            ? { ...d, ...meta(d), activityIds: d.activityIds.filter((x) => x !== a.id) }
            : d,
        ),
      };
    }
    case 'MOVE': {
      if (a.id === a.beforeId || !s.activities[a.id]) return s;
      return {
        ...s,
        days: s.days.map((d) => {
          const ids = d.activityIds.filter((x) => x !== a.id);
          if (d.id === a.dayId) {
            const at = a.beforeId ? ids.indexOf(a.beforeId) : ids.length;
            ids.splice(at, 0, a.id);
          } else if (ids.length === d.activityIds.length) return d;
          return { ...d, ...meta(d), activityIds: ids };
        }),
      };
    }
    default:
      return s;
  }
}

function history(state, action) {
  const { past, present, future } = state;
  if (action.type === 'HYDRATE') return { past: [], present: action.data, future: [] };
  if (action.type === 'UNDO')
    return past.length
      ? { past: past.slice(0, -1), present: past.at(-1), future: [present, ...future] }
      : state;
  if (action.type === 'REDO')
    return future.length ? { past: [...past, present], present: future[0], future: future.slice(1) } : state;
  const next = change(present, action);
  return next === present ? state : { past: [...past.slice(-49), present], present: next, future: [] };
}

// records that differ between two snapshots; one user action = one transaction
function diff(a, b) {
  return ['days', 'activities'].flatMap((kind) => {
    const map = (s) => new Map(Object.values(s[kind]).map((x) => [x.id, x]));
    const before = map(a);
    const after = map(b);
    return [...new Set([...before.keys(), ...after.keys()])]
      .filter((id) => before.get(id) !== after.get(id))
      .map((id) => ({ kind, id, before: before.get(id) ?? null, after: after.get(id) ?? null }));
  });
}

function write(present, records) {
  let days = [...present.days];
  const activities = { ...present.activities };
  records.forEach(({ kind, id, value }) => {
    if (kind === 'activities') {
      if (value) activities[id] = value;
      else delete activities[id];
    } else if (!value) days = days.filter((d) => d.id !== id);
    else if (days.some((d) => d.id === id)) days = days.map((d) => (d.id === id ? value : d));
    else days.push(value);
  });
  return { ...present, days, activities };
}

// removes a failed operation and later ones touching the same records
function rollback(state, opId) {
  const ids = new Set();
  const dropped = state.outbox.filter((op, i) => {
    const hit = op.opId === opId || (i > 0 && op.changes.some((c) => ids.has(c.id)));
    if (hit) op.changes.forEach((c) => ids.add(c.id));
    return hit;
  });
  const records = [...dropped].reverse().flatMap((op) => op.changes.map((c) => ({ ...c, value: c.before })));
  return {
    past: [],
    future: [],
    present: write(state.present, records),
    outbox: state.outbox.filter((op) => !dropped.includes(op)),
  };
}

export function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE': {
      const { outbox = [], ...present } = action.data;
      return { past: [], future: [], present, outbox };
    }
    case 'SYNCED':
      return { ...state, outbox: state.outbox.filter((op) => op.opId !== action.opId) };
    case 'ROLLBACK':
      return rollback(state, action.opId);
    case 'KEEP_MINE': {
      const versions = new Map(action.conflicts.map((c) => [c.id, c.server.version]));
      return {
        ...state,
        outbox: state.outbox.map((op) =>
          op.opId !== action.opId
            ? op
            : {
                ...op,
                changes: op.changes.map((c) =>
                  versions.has(c.id) ? { ...c, before: { ...c.before, version: versions.get(c.id) } } : c,
                ),
              },
        ),
      };
    }
    case 'USE_SERVER': {
      const next = rollback(state, action.opId);
      return {
        ...next,
        present: write(
          next.present,
          action.conflicts.map((c) => ({ ...c, value: c.server })),
        ),
      };
    }
    default: {
      const next = history(state, action);
      if (next === state) return state;
      const changes = diff(state.present, next.present);
      const outbox = changes.length
        ? [...state.outbox, { opId: crypto.randomUUID(), changes }]
        : state.outbox;
      return { ...next, outbox };
    }
  }
}
