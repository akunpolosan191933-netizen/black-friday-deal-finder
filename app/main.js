import { deals } from './data.js';
import * as views from './views.js';

let currentCategory = 'All';
let currentSearch = '';
let currentStore = 'All';
let currentMinDiscount = 0;
let currentSort = 'discount-desc';

function calcDiscount(price, was) {
  if (!was || was <= price) return 0;
  return Math.round(((was - price) / was) * 100);
}

function getFilteredDeals() {
  return deals.filter(d => {
    if (currentCategory !== 'All' && d.category !== currentCategory) {
      return false;
    }
    if (currentStore !== 'All' && d.store !== currentStore) {
      return false;
    }
    const disc = calcDiscount(d.price, d.was);
    if (disc < currentMinDiscount) {
      return false;
    }
    if (currentSearch.trim() !== '') {
      const q = currentSearch.toLowerCase();
      const matchTitle = (d.title || '').toLowerCase().includes(q);
      const matchStore = (d.store || '').toLowerCase().includes(q);
      const matchCat = (d.category || '').toLowerCase().includes(q);
      const matchWhy = (d.verdictWhy || '').toLowerCase().includes(q);
      if (!matchTitle && !matchStore && !matchCat && !matchWhy) {
        return false;
      }
    }
    return true;
  }).sort((a, b) => {
    if (currentSort === 'discount-desc') {
      return calcDiscount(b.price, b.was) - calcDiscount(a.price, a.was);
    }
    if (currentSort === 'price-asc') {
      return a.price - b.price;
    }
    if (currentSort === 'alpha') {
      return (a.title || '').localeCompare(b.title || '');
    }
    return 0;
  });
}

function render() {
  window.__shotReady = false;
  const appEl = document.getElementById('app');
  if (!appEl) return;

  const hash = window.location.hash || '#/';

  if (hash.startsWith('#/deal/')) {
    const id = hash.replace('#/deal/', '');
    const found = deals.find(d => d.id === id);
    if (found) {
      appEl.innerHTML = views.deal(found);
    } else {
      appEl.innerHTML = views.dealNotFound();
    }
  } else {
    const existingSearch = document.getElementById('search-input');
    if (!existingSearch) {
      appEl.innerHTML = views.list(getFilteredDeals());
      bindListListeners();
    } else {
      applyFiltersAndRender();
    }
  }

  syncFormInputs();
  window.__shotReady = true;
}

function syncFormInputs() {
  const searchInput = document.getElementById('search-input');
  if (searchInput && searchInput.value !== currentSearch) {
    searchInput.value = currentSearch;
  }
  const storeSelect = document.getElementById('store-select');
  if (storeSelect && storeSelect.value !== currentStore) {
    storeSelect.value = currentStore;
  }
  const discountSelect = document.getElementById('discount-select');
  if (discountSelect && discountSelect.value !== String(currentMinDiscount)) {
    discountSelect.value = String(currentMinDiscount);
  }
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect && sortSelect.value !== currentSort) {
    sortSelect.value = currentSort;
  }
  const chips = document.querySelectorAll('.chip');
  chips.forEach(chip => {
    if (chip.getAttribute('data-category') === currentCategory) {
      chip.classList.add('active');
    } else {
      chip.classList.remove('active');
    }
  });
}

function applyFiltersAndRender() {
  const filtered = getFilteredDeals();
  const container = document.getElementById('deals-container');
  const countText = document.getElementById('deal-count-text');
  if (container) container.innerHTML = views.rows(filtered);
  if (countText) countText.textContent = `${filtered.length} ${filtered.length === 1 ? 'deal' : 'deals'}`;
}

function bindListListeners() {
  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value;
      applyFiltersAndRender();
    });
  }

  const chipsContainer = document.getElementById('category-chips');
  if (chipsContainer) {
    chipsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('.chip');
      if (!btn) return;
      currentCategory = btn.getAttribute('data-category') || 'All';
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      applyFiltersAndRender();
    });
  }

  const storeSelect = document.getElementById('store-select');
  if (storeSelect) {
    storeSelect.addEventListener('change', (e) => {
      currentStore = e.target.value;
      applyFiltersAndRender();
    });
  }

  const discountSelect = document.getElementById('discount-select');
  if (discountSelect) {
    discountSelect.addEventListener('change', (e) => {
      currentMinDiscount = Number(e.target.value) || 0;
      applyFiltersAndRender();
    });
  }

  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentSort = e.target.value;
      applyFiltersAndRender();
    });
  }
}

window.addEventListener('hashchange', () => {
  render();
});

window.addEventListener('DOMContentLoaded', () => {
  render();
});
