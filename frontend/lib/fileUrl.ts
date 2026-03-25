export function resolveFileUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'duwbecqja';

  const buildCloudinaryUrl = (path: string) => {
    const normalized = path.startsWith('/') ? path.slice(1) : path;
    return `https://res.cloudinary.com/${cloudName}/${normalized}`;
  };

  // If it is already an absolute URL, return as-is unless it points to localhost with a raw upload path.
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      const isLocalhost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
      if (isLocalhost && parsed.pathname.startsWith('/raw/upload/')) {
        return buildCloudinaryUrl(parsed.pathname);
      }
    } catch (_err) {
      // ignore malformed URLs and fall through
    }
    return trimmed;
  }

  return buildCloudinaryUrl(trimmed);
}
