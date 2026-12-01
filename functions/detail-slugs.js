import { normalizeBlog } from './blog-record.js';
import { slugify } from '../assets/js/slugs.js';

export function availableSlug(name, id, used) {
  const base = slugify(name) || slugify(id) || 'chi-tiet';
  if (base === id || !used.has(base)) return base;
  const suffix = `${base}-${slugify(id)}`;
  let slug = suffix;
  for (let count = 2; used.has(slug); count++) slug = `${suffix}-${count}`;
  return slug;
}

export async function ensureBlogSlugTable(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS blog_slugs (
      slug TEXT PRIMARY KEY NOT NULL,
      blog_id TEXT NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
      is_current INTEGER NOT NULL CHECK (is_current IN (0, 1))
    )`),
    db.prepare('CREATE UNIQUE INDEX IF NOT EXISTS idx_blog_slugs_current ON blog_slugs(blog_id) WHERE is_current = 1'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_blog_slugs_blog ON blog_slugs(blog_id)')
  ]);
}

export async function storeExistingBlogSlugs(db) {
  const unstored = (await getDetailIndex(db, 'blog')).filter(blog => !blog.storedSlug);
  const insert = db.prepare(`INSERT INTO blog_slugs (slug, blog_id, is_current)
    SELECT ?, id, 1 FROM blogs WHERE id = ? ON CONFLICT DO NOTHING`);
  for (let index = 0; index < unstored.length; index += 50) {
    await db.batch(unstored.slice(index, index + 50).map(blog => insert.bind(blog.slug, blog.id)));
  }
}

export async function getDetailIndex(db, section) {
  const isBlog = section === 'blog';
  const { results } = await db.prepare(isBlog
    ? `SELECT b.id, b.title, b.is_active, b.created_at, s.slug AS path, s.is_current
       FROM blogs b LEFT JOIN blog_slugs s ON s.blog_id = b.id ORDER BY b.created_at, b.id`
    : 'SELECT id, name, is_active, created_at FROM products ORDER BY created_at, id').all();
  const used = new Set(results.map(row => row.id));
  const records = new Map();
  for (const { path, is_current, ...row } of results) {
    if (!records.has(row.id)) records.set(row.id, { ...row, aliases: [] });
    if (!path) continue;
    const record = records.get(row.id);
    used.add(path);
    if (is_current) record.storedSlug = path;
    else record.aliases.push(path);
  }
  return Array.from(records.values(), record => {
    const name = isBlog ? normalizeBlog(record).title : record.name;
    const slug = record.storedSlug || availableSlug(name, record.id, used);
    used.add(slug);
    return { ...record, slug };
  });
}

export async function getDetailSlugs(db, section) {
  const entries = await getDetailIndex(db, section);
  return new Map(entries.map(({ id, slug }) => [id, slug]));
}
