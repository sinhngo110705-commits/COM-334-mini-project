import { blogExcerpt, detailPath, displayImageUrl, escapeHtml, DISPLAY_LOGO } from './site-content.js';
import { slugify } from './slugs.js';

const FEATURED = document.getElementById('featured-blog-container');
const grid = document.getElementById('blog-grid') || document.getElementById('home-blog-grid');
const listing = Boolean(FEATURED);
const tabs = document.querySelectorAll('.filter-tab[data-filter]');
tabs.forEach(tab => { tab.dataset.filterManaged = ''; });

const legacyId = listing && location.hash.length > 1 ? location.hash.slice(1) : '';
if (legacyId) {
  try {
    location.replace(detailPath('blog', decodeURIComponent(legacyId)));
  } catch {
    location.replace('/blog');
  }
} else if (grid) {
  loadBlogs();
}

function blogCard(blog, featured = false) {
  const title = escapeHtml(blog.title);
  const category = slugify(blog.category);
  const description = (listing && blog.meta_description) || blogExcerpt(blog.content, featured ? 160 : 100);
  const date = (blog.created_at || '').split(/\D/).slice(0, 3).reverse().join('/');
  const heading = listing ? 'h2' : 'h3';
  return `
    <a href="${detailPath('blog', blog.slug || blog.id)}" class="blog-card${featured ? ' blog-featured' : ''}" data-category="${escapeHtml(category)}">
      <div class="blog-card-img">
        <img src="${escapeHtml(displayImageUrl(blog.image_url))}" alt="${title}" loading="lazy" decoding="async" />
        <span class="blog-card-cat">${escapeHtml(blog.category || 'Blog')}</span>
      </div>
      <div class="blog-card-body">
        <p class="blog-meta">${escapeHtml(date)} · ${blog.views || 0} lượt xem · ${blog.comment_count || 0} bình luận</p>
        <${heading}>${title}</${heading}>
        <p>${escapeHtml(description)}</p>
        <span class="read-more">Đọc bài viết →</span>
      </div>
    </a>`;
}

async function loadBlogs() {
  try {
    const response = await fetch('/api/blogs');
    const data = await response.json();
    if (!data.ok) throw new Error('Could not load blog');
    if (!data.blogs.length) {
      grid.textContent = 'Hiện chưa có bài viết nào.';
      return;
    }
    if (listing) FEATURED.innerHTML = blogCard(data.blogs[0], true);
    grid.innerHTML = (listing ? data.blogs.slice(1) : data.blogs.slice(0, 3)).map(blog => blogCard(blog)).join('');
    document.querySelectorAll('.blog-card img').forEach(img => {
      const fallback = () => { img.src = DISPLAY_LOGO; };
      img.addEventListener('error', fallback, { once: true });
      if (img.complete && !img.naturalWidth) fallback();
    });

    if (listing) {
      const cards = document.querySelectorAll('.blog-card[data-category]');
      const empty = document.getElementById('blog-empty-category');
      const filter = tab => {
        tabs.forEach(item => {
          item.classList.toggle('active', item === tab);
          item.setAttribute('aria-pressed', String(item === tab));
        });
        cards.forEach(card => {
          card.hidden = tab.dataset.filter !== 'all' && card.dataset.category !== tab.dataset.filter;
        });
        empty.hidden = Array.from(cards).some(card => !card.hidden);
      };
      tabs.forEach(tab => tab.addEventListener('click', () => filter(tab)));
      const category = new URLSearchParams(location.search).get('category');
      filter(Array.from(tabs).find(tab => tab.dataset.filter === category) || tabs[0]);
    }
  } catch {
    grid.textContent = 'Không thể tải bài viết. Vui lòng thử lại sau.';
  }
}
