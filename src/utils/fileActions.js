// Open / share / delete a vault entry. Shared by Home (eye button) and Files (rows).

import { openStored, shareStored } from '../storage/blobStore';
import { deleteEntry, markOpened } from '../storage/fileStore';
import { showAlert } from '../components/Dialog';

const MIME_TYPES = {
  pdf: 'application/pdf',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
};

function mimeFor(entry) {
  if (entry.mimeType) return entry.mimeType;
  const ext = entry.originalName?.split('.').pop()?.toLowerCase();
  return MIME_TYPES[ext];
}

export function showError(error, title = 'Something went wrong') {
  showAlert(title, String(error?.message ?? error));
}

function sampleNotice(entry) {
  showAlert(
    'Sample file',
    `${entry.name} is a demo entry, so there is nothing to open. Upload your own file to preview it here.`
  );
}

// Share sheet on phones; Web Share or a download in the browser.
export async function shareEntry(entry) {
  if (entry.kind !== 'file') return sampleNotice(entry);
  await shareStored(entry, mimeFor(entry));
}

// Records the open (for "Recent Open Files"), then previews the file
// (phone preview / share sheet, or a new browser tab / download on web).
export async function openEntry(entry) {
  try {
    await markOpened(entry.id);
    if (entry.kind !== 'file') return sampleNotice(entry);

    const found = await openStored(entry, mimeFor(entry));
    if (!found) showAlert('File missing', 'This file is no longer stored on this device.');
  } catch (error) {
    showError(error, 'Could not open the file');
  }
}

export function confirmDelete(entry) {
  showAlert('Delete file', `Delete "${entry.name}" from your vault?`, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: () => deleteEntry(entry.id).catch((e) => showError(e, 'Could not delete the file')),
    },
  ]);
}

// Items for a file's action menu (Files > ⋮ or long-press), shown in a <Sheet>.
export function entryActionItems(entry, { onChangeCourse }) {
  return [
    { key: 'open', label: 'Open', icon: 'eye', onPress: () => openEntry(entry) },
    { key: 'share', label: 'Share', icon: 'share', onPress: () => shareEntry(entry).catch(showError) },
    { key: 'course', label: 'Change course', description: `Now: ${entry.course}`, icon: 'tag', onPress: onChangeCourse },
    { key: 'delete', label: 'Delete', icon: 'trash-2', destructive: true, onPress: () => confirmDelete(entry) },
  ];
}
