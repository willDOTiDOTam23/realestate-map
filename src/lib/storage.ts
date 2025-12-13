interface CacheRecord<T> {
  value: T;
  timestamp: number;
}

const isBrowser = typeof window !== 'undefined';

export function readCache<T>(key: string, ttlMs?: number): T | null {
  if (!isBrowser || !window.localStorage) {
    return null;
  }

  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return null;
  }

  try {
    const record = JSON.parse(raw) as CacheRecord<T>;
    if (ttlMs && Date.now() - record.timestamp > ttlMs) {
      window.localStorage.removeItem(key);
      return null;
    }
    return record.value;
  } catch (error) {
    console.warn('Failed to parse cache entry', error);
    return null;
  }
}

export function writeCache<T>(key: string, value: T): void {
  if (!isBrowser || !window.localStorage) {
    return;
  }

  const record: CacheRecord<T> = {
    value,
    timestamp: Date.now(),
  };

  window.localStorage.setItem(key, JSON.stringify(record));
}
