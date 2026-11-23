// Vault storage: the list of stored files (details) lives in AsyncStorage; the
// file bytes go through blobStore (app folder on phones, IndexedDB in the browser).
// Screens read it with useVault(); every change is pushed to all of them at once.

import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { createStore, useStore } from './createStore';
import { clearBlobs, deleteBlob, saveBlob } from './blobStore';
import { categoryFromName } from '../data/categories';

const ENTRIES_KEY = 'sia:entries'; // same key as before, so existing uploads carry over
const SEEDED_KEY = 'acadvault:samples-seeded';

// kind: 'file'   -> a real file copied into the vault
//       'sample' -> demo entry from sampleData.js (no file on disk)
const vault = createStore({ ready: false, entries: [] });

// Old entries the new UI doesn't show (Forms links from v1). Kept so nothing is lost.
let hiddenEntries = [];
let loading = null;

// ---- internal helpers -------------------------------------------------------

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Bring entries saved by the first version of the app up to the current shape.
function normalize(entry) {
  return {
    ...entry,
    category: entry.category ?? categoryFromName(entry.name) ?? 'text',
    course: entry.course ?? 'General',
    originalName: entry.originalName ?? entry.name,
    lastOpenedAt: entry.lastOpenedAt ?? null,
  };
}

async function persist(entries) {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify([...hiddenEntries, ...entries]));
}

// Apply a change to the in-memory list right away (so two quick actions never
// overwrite each other), then save it. On a failed save the change is rolled back.
async function update(change) {
  const before = vault.get().entries;
  const after = change(before);
  vault.set({ ready: true, entries: after });
  try {
    await persist(after);
  } catch (error) {
    vault.set((state) => ({ ...state, entries: state.entries === after ? before : state.entries }));
    throw error;
  }
}

function sortNewest(entries) {
  return [...entries].sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

// ---- loading ----------------------------------------------------------------

export function loadVault() {
  if (!loading) {
    loading = (async () => {
      let raw = [];
      try {
        raw = JSON.parse((await AsyncStorage.getItem(ENTRIES_KEY)) ?? '[]');
      } catch {
        raw = [];
      }
      hiddenEntries = raw.filter((e) => e.kind !== 'file' && e.kind !== 'sample');
      const entries = raw.filter((e) => e.kind === 'file' || e.kind === 'sample').map(normalize);


      vault.set({ ready: true, entries: sortNewest(entries) });
    })().catch((error) => {
      loading = null; // allow a retry
      throw error;
    });
  }
  return loading;
}

// { ready, entries } — entries are newest first.
export function useVault() {
  useEffect(() => {
    loadVault().catch(() => {});
  }, []);
  return useStore(vault);
}

// ---- public API -------------------------------------------------------------

// Store a picked file in the vault and save its details.
// `uri` is the picked file's location; `file` is the browser File object (web only).
export async function addFile({ uri, file, originalName, title, size, category, course, mimeType }) {
  await loadVault();
  const id = makeId();
  const storedName = `${id}-${originalName.replace(/[^\w.\-]+/g, '_')}`;

  const storedSize = await saveBlob({ uri, file, storedName, size });

  const entry = {
    id,
    kind: 'file',
    name: title,
    originalName,
    category,
    course,
    mimeType: mimeType ?? null,
    size: storedSize,
    addedAt: new Date().toISOString(),
    lastOpenedAt: null,
    storedName,
  };

  try {
    await update((entries) => [entry, ...entries]);
  } catch (error) {
    // don't leave an orphan file behind if saving the details failed
    await deleteBlob(storedName).catch(() => {});
    throw error;
  }
  return entry;
}

// True if the same original file (name + size) is already in that category.
export async function isDuplicateFile({ originalName, size, category }) {
  await loadVault();
  return vault
    .get()
    .entries.some(
      (e) => e.kind === 'file' && e.category === category && e.originalName === originalName && e.size === size
    );
}

// Moves the entry to the top of "Recent Open Files".
export async function markOpened(id) {
  await loadVault();
  const now = new Date().toISOString();
  await update((entries) => entries.map((e) => (e.id === id ? { ...e, lastOpenedAt: now } : e)));
}

// Change one file's course tag (Files > long-press > Change course).
export async function setEntryCourse(id, course) {
  await loadVault();
  await update((entries) => entries.map((e) => (e.id === id ? { ...e, course } : e)));
}

// A course tag was renamed in My Courses: re-tag every file that used it.
export async function renameCourseTag(oldTag, newTag) {
  await loadVault();
  if (oldTag === newTag) return;
  await update((entries) => entries.map((e) => (e.course === oldTag ? { ...e, course: newTag } : e)));
}

export function countByCourse(entries, tag) {
  return entries.filter((e) => e.course === tag).length;
}

export async function deleteEntry(id) {
  await loadVault();
  const entry = vault.get().entries.find((e) => e.id === id);
  if (!entry) return;

  await update((entries) => entries.filter((e) => e.id !== id));
  if (entry.kind === 'file') await deleteBlob(entry.storedName);
}

export async function removeSamples() {
  await loadVault();
  await update((entries) => entries.filter((e) => e.kind !== 'sample'));
}

export async function clearAll() {
  await clearBlobs();
  hiddenEntries = [];
  await AsyncStorage.removeItem(ENTRIES_KEY);
  await AsyncStorage.setItem(SEEDED_KEY, '1'); // don't bring the demo files back
  vault.set({ ready: true, entries: [] });
}

// ---- selectors (pure, used by screens) -----------------------------------------

export function recentUploads(entries, count = 2) {
  return entries.slice(0, count); // entries are newest first
}

export function recentlyOpened(entries, count = 5) {
  return entries
    .filter((e) => e.lastOpenedAt)
    .sort((a, b) => b.lastOpenedAt.localeCompare(a.lastOpenedAt))
    .slice(0, count);
}

export function formatCount(entries) {
  return new Set(entries.map((e) => e.category)).size;
}

export function totalSize(entries) {
  return entries.reduce((sum, e) => sum + (e.kind === 'file' ? e.size || 0 : 0), 0);
}
