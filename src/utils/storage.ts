const memory: Record<string, string> = {};

export interface StorageResult {
  ok: boolean;
  quotaExceeded?: boolean;
}

export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        const parsed = JSON.parse(raw) as T;
        if (Array.isArray(fallback) && !Array.isArray(parsed)) {
          return fallback;
        }
        return parsed;
      }
    } catch {
      // Blocked or corrupted JSON: fall back safely
    }
    if (key in memory) {
      try {
        const parsed = JSON.parse(memory[key]) as T;
        if (Array.isArray(fallback) && !Array.isArray(parsed)) {
          return fallback;
        }
        return parsed;
      } catch {
        return fallback;
      }
    }
    return fallback;
  },

  set(key: string, value: unknown): StorageResult {
    const text = JSON.stringify(value);
    memory[key] = text;
    try {
      localStorage.setItem(key, text);
      return { ok: true };
    } catch (err) {
      const isQuota =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' ||
          err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
          err.code === 22);
      return { ok: false, quotaExceeded: isQuota };
    }
  },

  remove(key: string): void {
    delete memory[key];
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore blocked storage
    }
  },
};
