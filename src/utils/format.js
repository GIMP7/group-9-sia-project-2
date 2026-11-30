// Small formatting helpers shared by several screens.

// 148 KB, 4.2 MB, 1.1 GB
export function formatSize(bytes) {
  if (bytes == null) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

export function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

// long:  "Just now", "15 mins ago", "1 hour ago", "3 days ago"
// short: "now", "12m ago", "2h ago", "3d ago"
export function formatRelative(iso, { short = false, now = Date.now() } = {}) {
  const time = new Date(iso).getTime();
  if (Number.isNaN(time)) return '';
  const minutes = Math.max(0, Math.floor((now - time) / 60000));

  if (minutes < 1) return short ? 'now' : 'Just now';
  if (minutes < 60) return short ? `${minutes}m ago` : `${minutes} ${minutes === 1 ? 'min' : 'mins'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return short ? `${hours}h ago` : `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return short ? `${days}d ago` : `${days} ${days === 1 ? 'day' : 'days'} ago`;
  return formatDate(iso);
}

// "8 Files" / "1 File"
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
