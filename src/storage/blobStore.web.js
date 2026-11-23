// Where the actual file bytes live in the browser (npx expo start --web).
// expo-file-system does nothing on web, so files are kept in the browser's
// IndexedDB instead. Same functions as blobStore.native.js.

const DB_NAME = 'acadvault';
const STORE = 'files';

function open(version) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, version);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Opens the database, and repairs it if it exists without the "files" store
// (e.g. created by another tab or a browser extension).
async function openDb() {
  const db = await open();
  if (db.objectStoreNames.contains(STORE)) return db;
  const next = db.version + 1;
  db.close();
  return open(next);
}

// Runs one request in a transaction and resolves with its result once it's committed.
async function run(mode, makeRequest) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = makeRequest(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(request?.result);
    };
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Saving to browser storage was cancelled.'));
  });
}

// The web document picker gives a File object (`file`) and a blob: URL (`uri`).
// Returns the stored size in bytes.
export async function saveBlob({ uri, file, storedName }) {
  const blob = file ?? (await (await fetch(uri)).blob());
  try {
    await run('readwrite', (store) => store.put(blob, storedName));
  } catch (error) {
    if (error?.name === 'QuotaExceededError') {
      throw new Error('The browser is out of storage space for AcadVault. Delete some files and try again.');
    }
    throw error;
  }
  return blob.size;
}

export async function deleteBlob(storedName) {
  await run('readwrite', (store) => store.delete(storedName));
}

export async function clearBlobs() {
  await run('readwrite', (store) => store.clear());
}

function getBlob(storedName) {
  return run('readonly', (store) => store.get(storedName));
}

function download(url, name) {
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// Types the browser can show by itself; anything else (pptx, docx) is downloaded.
const VIEWABLE = /^(application\/pdf|image\/|video\/|text\/plain)/;

// Opens the file in a new tab, or downloads it. Returns false if it's missing.
export async function openStored(entry, mimeType) {
  const blob = await getBlob(entry.storedName);
  if (!blob) return false;

  const typed = blob.type || !mimeType ? blob : new Blob([blob], { type: mimeType });
  const url = URL.createObjectURL(typed);
  const opened = VIEWABLE.test(typed.type) ? window.open(url, '_blank') : null;
  if (!opened) download(url, entry.name); // not viewable, or the popup was blocked
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}

// Web Share API with the file where the browser supports it, otherwise a download.
export async function shareStored(entry, mimeType) {
  const blob = await getBlob(entry.storedName);
  if (!blob) throw new Error('This file is no longer stored in this browser.');
  const file = new File([blob], entry.name, { type: blob.type || mimeType || '' });

  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: entry.name });
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return; // user closed the share sheet
    }
  }
  const url = URL.createObjectURL(file);
  download(url, entry.name);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
