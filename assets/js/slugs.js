export function slugify(value) {
  return String(value || '').toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 140).replace(/-+$/g, '');
}

export function normalizeBlogSlug(value) {
  if (typeof value !== 'string' || value.length > 200 || /[\\/?#]/.test(value)) return '';
  const text = value.trim();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text) ? text : slugify(text);
}
