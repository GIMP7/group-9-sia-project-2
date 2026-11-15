// Storage layer: keeps the list of uploads (details) in AsyncStorage and copies
// picked files into the app's own folder. Uses the SDK 58 File/Directory API.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';

const ENTRIES_KEY = 'sia:entries';

export const GROUPS = {
  PRESENTATION: 'presentation',
  EXERCISE: 'exercise',
};

// ---- internal helpers -------------------------------------------------------

function uploadsDir() {
  const dir = new Directory(Paths.document, 'uploads');
  if (!dir.exists) dir.create();
  return dir;
}

async function readEntries() {
  const raw = await AsyncStorage.getItem(ENTRIES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeEntries(entries) {
  await AsyncStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---- public API -------------------------------------------------------------

// Full path of a stored file, built at runtime (not saved), because the app's
// folder path can change on iOS between launches or updates.
export function getFileUri(entry) {
  if (!entry || entry.kind !== 'file') return null;
  return new File(uploadsDir(), entry.storedName).uri;
}

// Copy a picked file into the app's folder and save its details.
// `uri` is the picked file's location (use copyToCacheDirectory: true in the picker).
export async function addFile({ uri, name, size, group }) {
  const id = makeId();
  const storedName = `${id}-${name.replace(/[^\w.\-]+/g, '_')}`;
  const dest = new File(uploadsDir(), storedName);

  await new File(uri).copy(dest);

  const entry = {
    id,
    kind: 'file',
    name,
    group,
    size: dest.size ?? size ?? 0,
    addedAt: new Date().toISOString(),
    storedName,
  };

  try {
    const entries = await readEntries();
    entries.push(entry);
    await writeEntries(entries);
  } catch (error) {
    // don't leave an orphan file behind if saving the details failed
    if (dest.exists) dest.delete();
    throw error;
  }
  return entry;
}

// Exercise link (Google/Microsoft Forms). No file is copied.
export async function addLink({ title, url }) {
  const entry = {
    id: makeId(),
    kind: 'link',
    group: GROUPS.EXERCISE,
    title,
    url,
    addedAt: new Date().toISOString(),
  };
  const entries = await readEntries();
  entries.push(entry);
  await writeEntries(entries);
  return entry;
}

// All entries, newest first. Pass a group to filter ('presentation' / 'exercise').
export async function listEntries(group) {
  const entries = await readEntries();
  return entries
    .filter((e) => !group || e.group === group)
    .sort((a, b) => b.addedAt.localeCompare(a.addedAt));
}

// True if a file with the same name and size already exists in that group.
export async function isDuplicateFile({ name, size, group }) {
  const entries = await readEntries();
  return entries.some(
    (e) => e.kind === 'file' && e.group === group && e.name === name && e.size === size
  );
}

export async function deleteEntry(id) {
  const entries = await readEntries();
  const entry = entries.find((e) => e.id === id);
  if (!entry) return;

  if (entry.kind === 'file') {
    const file = new File(uploadsDir(), entry.storedName);
    if (file.exists) file.delete();
  }
  await writeEntries(entries.filter((e) => e.id !== id));
}

// Total bytes used by stored files (links take no space).
export async function getTotalSize() {
  const entries = await readEntries();
  return entries.reduce((sum, e) => sum + (e.kind === 'file' ? e.size || 0 : 0), 0);
}

export async function clearAll() {
  const dir = new Directory(Paths.document, 'uploads');
  if (dir.exists) dir.delete();
  await AsyncStorage.removeItem(ENTRIES_KEY);
}
