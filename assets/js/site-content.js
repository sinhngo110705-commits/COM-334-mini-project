export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

export function detailPath(section, id) {
  return `/${section}/${encodeURIComponent(id)}`;
}

export function safeUrl(value, origin) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim(), `${origin}/`);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export const LOGO = '/assets/images/logo.jpeg';
export const DISPLAY_LOGO = '/assets/images/logo.webp';

export function imageUrl(value, origin = location.origin) {
  return safeUrl(value, origin) || LOGO;
}

export function displayImageUrl(value, origin = location.origin) {
  const src = imageUrl(value, origin);
  const url = new URL(src, origin);
  if (url.origin !== origin) return src;
  if (url.pathname === LOGO) url.pathname = DISPLAY_LOGO;
  if (/^\/assets\/images\/(?:products\/(?:almond|cashew|lotus|oat|walnut)|blog\/blog(?:[123]|_(?:cong_thuc_[12]|dinh_duong_[12]|fitness_1|gia_dinh_1)))\.png$/.test(url.pathname)) {
    url.pathname = url.pathname.replace(/\.png$/, '.webp');
  }
  return url.href;
}

export function blogExcerpt(content, length = 150) {
  const words = (content || '').replace(/<[^>]*>/g, ' ')
    .replace(/&(?:nbsp|amp|quot|lt|gt|#39);/g, entity => ({
      '&nbsp;': ' ', '&amp;': '&', '&quot;': '"', '&lt;': '<', '&gt;': '>', '&#39;': "'"
    })[entity]).replace(/\s+/g, ' ').trim();
  return words.length > length ? `${words.slice(0, length).trimEnd()}…` : words;
}
