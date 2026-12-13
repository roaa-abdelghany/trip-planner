const meta = (old) => ({ version: (old?.version ?? 0) + 1, lastModifiedAt: Date.now() });
export const newDay = (title) => ({ id: crypto.randomUUID(), title, archived: false, activityIds: [], ...meta() });

export const initialState = {
  past: [], future: [],
  present: { budget: 10000, days: [newDay('Unscheduled Ideas'), newDay('Day 1: Arrival')], activities: {} },
};

const mapDay = (s, id, fn) => ({
  ...s, days: s.days.map((d) => (d.id === id ? { ...fn(d), ...meta(d) } : d)),
});

function change(s, a) {
  switch (a.type) {
    case 'SET_BUDGET': return { ...s, budget: a.budget };
    case 'ADD_DAY': return { ...s, days: [...s.days, newDay(a.title)] };
    case 'RENAME_DAY': return mapDay(s, a.id, (d) => ({ ...d, title: a.title }));
    case 'ARCHIVE_DAY': return mapDay(s, a.id, (d) => ({ ...d, archived: true }));
    case 'SAVE_ACTIVITY': {
      const id = a.activity.id ?? crypto.randomUUID();
      const old = s.activities[id];
      const next = { ...s, activities: { ...s.activities, [id]: { ...a.activity, id, ...meta(old) } } };
      return old ? next : mapDay(next, a.dayId, (d) => ({ ...d, activityIds: [...d.activityIds, id] }));
    }
    case 'DELETE_ACTIVITY': {
      const activities = { ...s.activities };
      delete activities[a.id];
      return { ...s, activities, days: s.days.map((d) => d.activityIds.includes(a.id)
        ? { ...d, ...meta(d), activityIds: d.activityIds.filter((x) => x !== a.id) } : d) };
    }
    case 'MOVE': {
      if (a.id === a.beforeId || !s.activities[a.id]) return s;
      return { ...s, days: s.days.map((d) => {
        const ids = d.activityIds.filter((x) => x !== a.id);
        if (d.id === a.dayId) {
          const at = a.beforeId ? ids.indexOf(a.beforeId) : ids.length;
          ids.splice(at, 0, a.id);
        } else if (ids.length === d.activityIds.length) return d;
        return { ...d, ...meta(d), activityIds: ids };
      }) };
    }
    default: return s;
  }
}

export function tripReducer(state, action) {
  const { past, present, future } = state;
  if (action.type === 'HYDRATE') return { past: [], present: action.data, future: [] };
  if (action.type === 'UNDO')
    return past.length ? { past: past.slice(0, -1), present: past.at(-1), future: [present, ...future] } : state;
  if (action.type === 'REDO')
    return future.length ? { past: [...past, present], present: future[0], future: future.slice(1) } : state;
  const next = change(present, action);
  return next === present ? state : { past: [...past.slice(-49), present], present: next, future: [] };
}
