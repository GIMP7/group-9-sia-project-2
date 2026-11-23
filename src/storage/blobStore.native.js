// Where the actual file bytes live on phones (iOS / Android): a copy in the app's
// own "uploads" folder, via the SDK 58 File/Directory API.
// The browser version is blobStore.web.js; Metro picks the right one automatically.

import { Directory, File, Paths } from 'expo-file-system';
import * as LegacyFS from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { showAlert } from '../components/Dialog';

const UPLOADS_URI = `${LegacyFS.documentDirectory}uploads/`;

async function ensureUploadsDir() {
  const info = await LegacyFS.getInfoAsync(UPLOADS_URI);
  if (!info.exists) {
    await LegacyFS.makeDirectoryAsync(UPLOADS_URI, { intermediates: true });
  }
}

function storedFile(storedName) {
  const dir = new Directory(Paths.document, 'uploads');
  return new File(dir, storedName);
}

// Copy a picked file into the vault. Returns the stored size in bytes.
export async function saveBlob({ uri, storedName, size }) {
  await ensureUploadsDir();
  const destUri = `${UPLOADS_URI}${storedName}`;

  try {
    await LegacyFS.copyAsync({ from: uri, to: destUri });
  } catch {
    // Fallback for Android content:// providers that disallow direct file-channel copy
    const base64 = await LegacyFS.readAsStringAsync(uri, {
      encoding: LegacyFS.EncodingType.Base64,
    });
    await LegacyFS.writeAsStringAsync(destUri, base64, {
      encoding: LegacyFS.EncodingType.Base64,
    });
  }

  const info = await LegacyFS.getInfoAsync(destUri);
  return info.size ?? size ?? 0;
}

export async function deleteBlob(storedName) {
  const file = storedFile(storedName);
  if (file.exists) file.delete();
}

export async function clearBlobs() {
  const dir = new Directory(Paths.document, 'uploads');
  if (dir.exists) dir.delete();
}

// Share sheet for a stored file.
export async function shareStored(entry, mimeType) {
  if (!(await Sharing.isAvailableAsync())) {
    showAlert('Sharing not available', 'This device cannot share files from the app.');
    return;
  }
  await Sharing.shareAsync(storedFile(entry.storedName).uri, { mimeType, dialogTitle: entry.name });
}

// In-app preview where the phone supports it, otherwise the share sheet.
// Returns false if the file is no longer on the device.
export async function openStored(entry, mimeType) {
  const file = storedFile(entry.storedName);
  if (!file.exists) return false;
  try {
    if (await file.canPreview()) {
      await file.preview({ title: entry.name });
      return true;
    }
  } catch {
    // preview not available for this file: use the share sheet instead
  }
  await shareStored(entry, mimeType);
  return true;
}