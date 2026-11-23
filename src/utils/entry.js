// Small helpers for showing a stored entry in lists.

import { getCategory } from '../data/categories';
import { formatSize } from './format';

export function entryTitle(entry) {
  return entry.name;
}

export function entryCategory(entry) {
  return getCategory(entry.category);
}

// "CS 101 • 18.4 MB"
export function entrySubtitle(entry) {
  return [entry.course, formatSize(entry.size)].filter(Boolean).join(' • ');
}

// Search box: matches file name or course tag, case-insensitive.
export function matchesQuery(entry, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return entry.name.toLowerCase().includes(q) || (entry.course ?? '').toLowerCase().includes(q);
}
