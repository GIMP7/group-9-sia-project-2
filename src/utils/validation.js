// Input checks used by the Upload and Account screens.

import { fileExtension } from '../data/categories';
import { formatSize } from './format';

// Checks a picked file against the selected format. The extension is checked
// rather than the MIME type, because phones don't always report the type reliably.
// Returns { ok: true } or { ok: false, title, message }.
export function validatePickedFile(asset, category) {
  const ext = fileExtension(asset?.name);
  if (!category.extensions.includes(ext)) {
    return {
      ok: false,
      title: 'Wrong file type',
      message: `${category.label} uploads accept ${category.extensions.join(', ')} files only.`,
    };
  }
  if (asset.size != null && asset.size > category.maxBytes) {
    return {
      ok: false,
      title: 'File too large',
      message: `${asset.name} is ${formatSize(asset.size)}. ${category.label} files can be up to ${formatSize(category.maxBytes)}.`,
    };
  }
  return { ok: true };
}

// Makes the stored name from the title the student typed: trims it, removes
// characters that aren't allowed in file names, and keeps the original extension
// ("Trees and Graphs Week 7" + .pptx -> "Trees and Graphs Week 7.pptx").
// Returns { ok: true, name } or { ok: false, error }.
export function buildFileTitle(title, originalName) {
  const ext = fileExtension(originalName);
  const clean = String(title ?? '').replace(/[\\/:*?"<>|]+/g, '').trim();
  if (!clean) return { ok: false, error: 'Enter a file title.' };
  if (clean.length > 120) return { ok: false, error: 'Keep the title under 120 characters.' };
  const name = ext && !clean.toLowerCase().endsWith(ext) ? `${clean}${ext}` : clean;
  return { ok: true, name };
}

// Course tag + optional name from Account > My Courses. `courses` is the current
// list and `editingId` the course being edited, so a tag can't be used twice.
export function validateCourse({ tag, name }, courses, editingId = null) {
  const cleanTag = String(tag ?? '').replace(/\s+/g, ' ').trim();
  const cleanName = String(name ?? '').replace(/\s+/g, ' ').trim();
  const errors = {};
  if (!cleanTag) errors.tag = 'Enter a course tag, e.g. IT 301.';
  else if (cleanTag.length > 20) errors.tag = 'Keep the tag under 20 characters.';
  else if (courses.some((c) => c.id !== editingId && c.tag.toLowerCase() === cleanTag.toLowerCase())) {
    errors.tag = `${cleanTag} is already in your courses.`;
  }
  if (cleanName.length > 60) errors.name = 'Keep the course name under 60 characters.';
  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, value: { tag: cleanTag, name: cleanName } };
}

export function validateEmail(input) {
  const text = String(input ?? '').trim();
  if (!text) return { ok: false, error: 'Enter your student email.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return { ok: false, error: 'Enter a valid email address.' };
  return { ok: true, value: text };
}

export function validateRequired(input, label) {
  const text = String(input ?? '').trim();
  return text ? { ok: true, value: text } : { ok: false, error: `Enter your ${label}.` };
}

export function validateYear(input) {
  const year = Number(String(input ?? '').trim());
  if (!Number.isInteger(year) || year < 1 || year > 6) return { ok: false, error: 'Year must be 1 to 6.' };
  return { ok: true, value: year };
}
