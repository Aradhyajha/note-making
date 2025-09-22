export type JSONValue = string | number | boolean | null | JSONValue[] | { [k: string]: JSONValue };

export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function save<T extends JSONValue>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export const ids = {
  uid() {
    if (crypto?.randomUUID) return crypto.randomUUID();
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  },
};
