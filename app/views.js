export function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatPrice(num) {
  return Number(num).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function calcDiscount(price, was) {
  if (!was || was <= price) return 0;
  return Math.round(((was - price) / was) * 100);
}

export function formatDate(isoStr) {
  try {
    const d = new Date(isoStr);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = d.getUTCDate();
    const mon = months[d.getUTCMonth()];
    const yr = d.getUTCFullYear();
    const hr = String(d.getUTCHours()).padStart(2, '0');
    const min = String(d.getUTCMinutes()).padStart(2, '0');
    return `${day} ${mon} ${yr}, ${hr}:${min} UTC`;
  } catch {
    return '28 Nov 2026, 13:30 UTC';
  }
}

export function verdictClass(verdict) {
  const v = (verdict || '').toUpperCase();
  if (v === 'NEW LOW') return 'verdict-new-low';
  if (v === 'STRONG DEAL') return 'verdict-strong';
  return 'verdict-weak';
}

export function card(d) {
  const disc = calcDiscount(d.price, d.was);
  const vClass = verdictClass(d.verdict);
  return `
    <article class="deal-card">
      <div class="card-meta">
        <span class="store-badge">${escapeHtml(d.store)}</span>
        <span class="category-badge">${escapeHtml(d.category)}</span>
      </div>
      <h3 class="deal-title"><a href="#/deal/${escapeHtml(d.id)}">${escapeHtml(d.title)}</a></h3>
      <div class="price-row">
        <span class="sale-price">${formatPrice(d.price)}</span>
        <span class="usual-price">${formatPrice(d.was)}</span>
        ${disc > 0 ? `<span class="discount-badge">-${disc}%</span>` : ''}
      </div>
      <div class="verdict-box">
        <span class="verdict-badge ${vClass}">${escapeHtml(d.verdict)}</span>
        <p class="verdict-why">${escapeHtml(d.verdictWhy)}</p>
      </div>
      <div class="card-footer">
        <span class="checked-info">Checked 28 Nov 2026 · ${escapeHtml(d.source)}</span>
        <a href="${escapeHtml(d.url)}" target="_blank" rel="noopener" class="store-link">View at ${escapeHtml(d.store)} →</a>
      </div>
    </article>
  `;
}

export function rows(deals) {
  if (!deals || deals.length === 0) {
    return missing();
  }
  return `<div class="deal-grid">${deals.map(card).join('')}</div>`;
}

export function list(deals) {
  return `
    <div class="list-container">
      <div class="hero-section">
        <h2>Black Friday Deal Finder</h2>
        <p class="intro-text">16 real deals, prices checked on 28 Nov 2026 — no invented prices.</p>
      </div>
      <div class="filter-bar">
        <div class="filter-group search-group">
          <input type="search" id="search-input" placeholder="Search products, stores, categories..." aria-label="Search deals">
        </div>
        <div class="filter-group category-chips" id="category-chips">
          <button type="button" class="chip active" data-category="All">All</button>
          <button type="button" class="chip" data-category="TVs">TVs</button>
          <button type="button" class="chip" data-category="Laptops">Laptops</button>
          <button type="button" class="chip" data-category="Audio">Audio</button>
          <button type="button" class="chip" data-category="Gaming">Gaming</button>
        </div>
        <div class="filter-group select-group">
          <label for="store-select">Store:</label>
          <select id="store-select">
            <option value="All">All stores</option>
            <option value="Amazon">Amazon</option>
            <option value="Best Buy">Best Buy</option>
            <option value="Walmart">Walmart</option>
            <option value="Bose">Bose</option>
          </select>
        </div>
        <div class="filter-group select-group">
          <label for="discount-select">Min Discount:</label>
          <select id="discount-select">
            <option value="0">Any discount</option>
            <option value="20">20%+</option>
            <option value="30">30%+</option>
            <option value="50">50%+</option>
          </select>
        </div>
        <div class="filter-group select-group">
          <label for="sort-select">Sort by:</label>
          <select id="sort-select">
            <option value="discount-desc">Biggest discount</option>
            <option value="price-asc">Lowest price</option>
            <option value="alpha">A–Z</option>
          </select>
        </div>
      </div>
      <div class="count-bar">
        <span id="deal-count-text">${deals.length} deals</span>
      </div>
      <div id="deals-container">
        ${rows(deals)}
      </div>
    </div>
  `;
}

export function deal(d) {
  const disc = calcDiscount(d.price, d.was);
  const vClass = verdictClass(d.verdict);
  const checkedFormatted = formatDate(d.checked);
  return `
    <div class="detail-container">
      <nav class="detail-nav">
        <a href="#/" class="back-link">← Back to all deals</a>
      </nav>
      <article class="deal-detail-card">
        <div class="detail-header">
          <div class="card-meta">
            <span class="store-badge">${escapeHtml(d.store)}</span>
            <span class="category-badge">${escapeHtml(d.category)}</span>
            <span class="source-badge">Source: ${escapeHtml(d.source)}</span>
          </div>
          <h1>${escapeHtml(d.title)}</h1>
        </div>
        <div class="detail-pricing">
          <div class="price-block">
            <span class="sale-price-large">${formatPrice(d.price)}</span>
            <span class="usual-price-struck">${formatPrice(d.was)}</span>
            ${disc > 0 ? `<span class="discount-badge-large">${disc}% off</span>` : ''}
          </div>
        </div>
        <div class="detail-verdict-section">
          <div class="verdict-banner ${vClass}">
            <strong>${escapeHtml(d.verdict)}</strong>
            <p>${escapeHtml(d.verdictWhy)}</p>
          </div>
        </div>
        <div class="detail-info-grid">
          <div class="info-item">
            <span class="info-label">Price Checked</span>
            <span class="info-value">${escapeHtml(checkedFormatted)}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Retailer</span>
            <span class="info-value">${escapeHtml(d.store)}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Category</span>
            <span class="info-value">${escapeHtml(d.category)}</span>
          </div>
        </div>
        <div class="detail-actions">
          <a href="${escapeHtml(d.url)}" target="_blank" rel="noopener" class="btn-primary">View at ${escapeHtml(d.store)} →</a>
        </div>
      </article>
    </div>
  `;
}

export function missing() {
  return `<div class="empty-state"><p>No deal matches your filters.</p></div>`;
}

export function dealNotFound() {
  return `<div class="empty-state"><p>Deal not found.</p><p><a href="#/" class="back-link">Back to all deals</a></p></div>`;
}
