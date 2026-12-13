const RATES = { 'L.E.': 1, USD: 0.02, EUR: 0.018 }; // fixed demo rates
export const money = (v, c) => `${(v * RATES[c]).toFixed(2)} ${c}`;
export const time = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;
export const totals = (list) =>
  list.reduce((t, a) => ({ cost: t.cost + a.cost, duration: t.duration + a.duration }), {
    cost: 0,
    duration: 0,
  });
export const matches = (a, q, tag) =>
  (!tag || a.tags.includes(tag)) && `${a.title} ${a.notes}`.toLowerCase().includes(q.toLowerCase());
