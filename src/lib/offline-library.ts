// Device-local copies of weekly magazines and infographics so members can read without internet.
type Saved = { key: string; blob: Blob; savedAt: string };
function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('ces-offline-library', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('files', { keyPath: 'key' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await open();
  return await new Promise<T>((resolve, reject) => {
    const tx = db.transaction('files', mode); const req = fn(tx.objectStore('files'));
    req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); tx.oncomplete = () => db.close();
  });
}
export const offlineKey = (kind: 'magazine' | 'infographic', week: number, lang = '') => `${kind}:${week}:${lang}`;
export async function saveOffline(key: string, url: string) {
  const res = await fetch(url); if (!res.ok) throw new Error(`Descarga fallida (${res.status})`);
  const blob = await res.blob(); await run('readwrite', s => s.put({ key, blob, savedAt: new Date().toISOString() } satisfies Saved));
}
export async function readOffline(key: string) { return (await run<Saved | undefined>('readonly', s => s.get(key)))?.blob ?? null; }
export async function removeOffline(key: string) { await run('readwrite', s => s.delete(key)); }
export async function listOffline() { return (await run<IDBValidKey[]>('readonly', s => s.getAllKeys())).map(String); }
