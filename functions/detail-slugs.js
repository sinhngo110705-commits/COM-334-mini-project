import { normalizeBlog } from './blog-record.js';

export function slugify(title) {
  return String(title || '').toLowerCase().normalize('NFD')
    .replace(/\p{M}/gu, '').replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 140).replace(/-+$/g, '');
}

export async function getDetailIndex(db, section) {
  const { results } = await db.prepare(section === 'blog'
    ? 'SELECT id, title, is_active, created_at FROM blogs ORDER BY created_at, id'
    : 'SELECT id, name, is_active, created_at FROM products ORDER BY created_at, id').all();
  const used = new Set(results.map(record => record.id));
  return results.map(record => {
    const name = section === 'blog' ? normalizeBlog(record).title : record.name;
    const base = slugify(name) || slugify(record.id) || 'chi-tiet';
    let slug = base;
    if (slug !== record.id && used.has(slug)) {
      const suffix = `${base}-${slugify(record.id)}`;
      slug = suffix;
      for (let count = 2; used.has(slug); count++) slug = `${suffix}-${count}`;
    }
    used.add(slug);
    return { ...record, slug };
  });
}

export async function getDetailSlugs(db, section) {
  const entries = await getDetailIndex(db, section);
  return new Map(entries.map(({ id, slug }) => [id, slug]));
}
