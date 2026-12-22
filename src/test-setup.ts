// Vitest runs in node, which has no localStorage; zustand persist would warn and skip saving.
const data = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k) => data.get(k) ?? null,
  setItem: (k, v) => void data.set(k, String(v)),
  removeItem: (k) => void data.delete(k),
  clear: () => data.clear(),
  key: (i) => [...data.keys()][i] ?? null,
  get length() {
    return data.size;
  },
};
