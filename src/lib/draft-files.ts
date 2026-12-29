import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { ShopDraft } from "@/lib/data/schema";

/**
 * The files creators send — draft media and Story screenshots. They're too big for localStorage, so
 * they sit in IndexedDB until there's real storage, and rows point at them as `stored:{id}`. A
 * file is only kept once it's sent; before that it lasts as long as the tab.
 */

type Media = NonNullable<ShopDraft["media"]>[number];

const PREFIX = "stored:";
const DATABASE = "creatorshop";
const STORE = "files";

const picked = new Map<string, File>();
/** Object URLs by file id. Null once a file is known to be gone. */
const urls = new Map<string, string | null>();
const loading = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;

function notify() {
  version += 1;
  listeners.forEach((listener) => listener());
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** Takes a file the creator picked and gives it a preview. */
export function pickFile(file: File): Media {
  const id = crypto.randomUUID();
  const url = URL.createObjectURL(file);
  picked.set(id, file);
  urls.set(id, url);
  return { id, url, kind: file.type.startsWith("video/") ? "video" : "image" };
}

/** Lets go of a preview. If the file was already sent, it's read back the next time something shows it. */
export function releaseFile({ id, url }: Media) {
  if (!url.startsWith("blob:")) return;
  URL.revokeObjectURL(url);
  urls.delete(id);
  picked.delete(id);
}

/** Keeps sent files, and returns the media as rows should store it. */
export function keepFiles(media: Media[]): Media[] {
  const files = media.flatMap(({ id }) => {
    const file = picked.get(id);
    return file ? [{ id, file }] : [];
  });
  if (files.length > 0) {
    open()
      .then((database) => {
        const transaction = database.transaction(STORE, "readwrite");
        for (const { id, file } of files) transaction.objectStore(STORE).put(file, id);
        transaction.oncomplete = () => database.close();
      })
      .catch(() => {
        // Storage can be blocked. The files still show until the tab closes.
      });
  }
  return media.map((item) => (item.url.startsWith("blob:") ? { ...item, url: `${PREFIX}${item.id}` } : item));
}

async function load(id: string) {
  if (loading.has(id) || urls.has(id)) return;
  loading.add(id);
  let file: File | undefined;
  try {
    const database = await open();
    file = await new Promise((resolve, reject) => {
      const request = database.transaction(STORE).objectStore(STORE).get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    database.close();
  } catch {
    // Treated as gone.
  }
  loading.delete(id);
  urls.set(id, file ? URL.createObjectURL(file) : null);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

const NO_MEDIA: Media[] = [];

/** Media ready to show: stored files get a URL as they load, and any that are gone are left out. */
export function useStoredMedia(media: Media[] = NO_MEDIA) {
  const loaded = useSyncExternalStore(subscribe, () => version, () => 0);

  useEffect(() => {
    for (const { url } of media) if (url.startsWith(PREFIX)) void load(url.slice(PREFIX.length));
  }, [media, loaded]);

  return useMemo(() => {
    // `loaded` changes whenever a file arrives, which is what makes this worth working out again.
    void loaded;
    const resolved = media.map((item) => ({ item, url: item.url.startsWith(PREFIX) ? urls.get(item.id) : item.url }));
    return { media: resolved.flatMap(({ item, url }) => (url ? [{ ...item, url }] : [])), missing: resolved.some(({ url }) => url === null) };
  }, [media, loaded]);
}
