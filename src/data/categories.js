// The 5 learning-material formats AcadVault accepts. Upload, Files and Home all read
// from this list, so adding or changing a format happens here only.
// Colors per format are in theme.js (colors.category[key]) so they follow dark mode.

const MB = 1024 * 1024;

export const CATEGORIES = [
  {
    key: 'pdf',
    label: 'PDF',
    groupTitle: 'PDF Documents',
    headerBadge: 'PDF',
    description: 'Lecture notes & papers (.pdf)',
    icon: 'file-text',
    extensions: ['.pdf'],
    mimeTypes: ['application/pdf'],
    maxBytes: 100 * MB,
  },
  {
    key: 'ppt',
    label: 'PPT',
    groupTitle: 'PPT Presentations',
    headerBadge: 'PPT',
    description: 'Slide decks & decks (.pptx)',
    icon: 'monitor',
    extensions: ['.pptx', '.ppt'],
    mimeTypes: [
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-powerpoint',
    ],
    maxBytes: 250 * MB,
  },
  {
    key: 'text',
    label: 'Texts',
    groupTitle: 'Text Notes',
    headerBadge: 'Texts',
    description: 'Study guides (.txt / .docx)',
    icon: 'align-left',
    extensions: ['.txt', '.docx'],
    mimeTypes: [
      'text/plain',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    maxBytes: 25 * MB,
  },
  {
    key: 'image',
    label: 'Pictures',
    groupTitle: 'Pictures',
    headerBadge: 'PNG',
    description: 'Diagrams & snaps (.png / .jpg)',
    icon: 'image',
    extensions: ['.png', '.jpg', '.jpeg'],
    mimeTypes: ['image/png', 'image/jpeg'],
    maxBytes: 50 * MB,
  },
  {
    key: 'video',
    label: 'Videos',
    groupTitle: 'Videos',
    headerBadge: 'MP4',
    description: 'Recorded lectures & demos (.mp4 / .mov)',
    icon: 'video',
    extensions: ['.mp4', '.mov'],
    mimeTypes: ['video/mp4', 'video/quicktime'],
    maxBytes: 1024 * MB,
  },
];

export const CATEGORY_BY_KEY = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));

export function getCategory(key) {
  return CATEGORY_BY_KEY[key] ?? CATEGORY_BY_KEY.text;
}

export function fileExtension(name = '') {
  const match = String(name).toLowerCase().match(/\.[a-z0-9]+$/);
  return match ? match[0] : '';
}

// Which category a file name belongs to, or null if no format accepts it.
export function categoryFromName(name) {
  const ext = fileExtension(name);
  return CATEGORIES.find((c) => c.extensions.includes(ext))?.key ?? null;
}

// "Supports .pptx, .ppt up to 250 MB"
export function supportsLabel(category) {
  const mb = category.maxBytes / MB;
  const limit = mb >= 1024 ? `${mb / 1024} GB` : `${mb} MB`;
  return `Supports ${category.extensions.join(', ')} up to ${limit}`;
}
