// Small helpers for showing a stored entry (a file or a saved link) in lists.

export function entryTitle(entry) {
  return entry.kind === 'file' ? entry.name : entry.title;
}

// Short label for the badge: the file extension (PPTX, PDF, ...) or FORM for links.
export function entryBadge(entry) {
  if (entry.kind === 'link') return 'FORM';
  const ext = entry.name?.includes('.') ? entry.name.split('.').pop().toUpperCase() : '';
  return ext && ext.length <= 5 ? ext : 'FILE';
}
