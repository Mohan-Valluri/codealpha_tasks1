const FALLBACK_PRODUCTS = PRODUCT_CATALOG;

const STORAGE_KEYS = {
  user: 'shopUser',
  cart: 'shopCart',
  wishlist: 'shopWishlist',
};

const appState = {
  user: null,
  productCatalog: [],
  products: [],
  categories: ['All'],
  selectedCategory: 'All',
  searchQuery: '',
  sortBy: 'default',
  cart: [],
  wishlist: [],
  activeProductId: null,
};

const views = {
  signinPage: document.getElementById('signinPage'),
  homePage: document.getElementById('homePage'),
  detailPage: document.getElementById('detailPage'),
  cartPage: document.getElementById('cartPage'),
  wishlistPage: document.getElementById('wishlistPage'),
  orderPage: document.getElementById('orderPage'),
};

const emailInput = document.getElementById('emailInput');
const signInButton = document.getElementById('signInButton');
const logoutButton = document.getElementById('logoutButton');
const profileAvatar = document.getElementById('profileAvatar');
const profileName = document.getElementById('profileName');
const profileEmail = document.getElementById('profileEmail');
const searchField = document.getElementById('searchField');
const sortSelect = document.getElementById('sortSelect');
const categoryList = document.getElementById('categoryList');
const resultCount = document.getElementById('resultCount');
const productGrid = document.getElementById('productGrid');
const backToHome = document.getElementById('backToHome');
const detailImage = document.getElementById('detailImage');
const detailTitle = document.getElementById('detailTitle');
const detailDescription = document.getElementById('detailDescription');
const detailCategory = document.getElementById('detailCategory');
const detailRating = document.getElementById('detailRating');
const detailStock = document.getElementById('detailStock');
const detailPrice = document.getElementById('detailPrice');
const detailAddButton = document.getElementById('detailAddButton');
const detailAddCartButton = document.getElementById('detailAddCartButton');
const detailRelated = document.getElementById('detailRelated');
const detailRelatedCount = document.getElementById('detailRelatedCount');
const cartNavButton = document.getElementById('cartNavButton');
const wishlistNavButton = document.getElementById('wishlistNavButton');
const cartBadge = document.getElementById('cartBadge');
const wishlistBadge = document.getElementById('wishlistBadge');
const backFromCart = document.getElementById('backFromCart');
const backFromWishlist = document.getElementById('backFromWishlist');
const cartItems = document.getElementById('cartItems');
const cartFooter = document.getElementById('cartFooter');
const cartSummary = document.getElementById('cartSummary');
const cartTotal = document.getElementById('cartTotal');
const checkoutButton = document.getElementById('checkoutButton');
const wishlistItems = document.getElementById('wishlistItems');
const wishlistSummary = document.getElementById('wishlistSummary');
const orderMessage = document.getElementById('orderMessage');
const orderId = document.getElementById('orderId');
const backToShopButton = document.getElementById('backToShopButton');
const toastContainer = document.getElementById('toastContainer');

function showView(viewId) {
  Object.entries(views).forEach(([id, element]) => {
    element.classList.toggle('hidden', id !== viewId);
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function saveState() {
  if (appState.user) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(appState.user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.user);
  }
  localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(appState.cart));
  localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(appState.wishlist));
}

function loadState() {
  try {
    const savedUser = localStorage.getItem(STORAGE_KEYS.user);
    const savedCart = localStorage.getItem(STORAGE_KEYS.cart);
    const savedWishlist = localStorage.getItem(STORAGE_KEYS.wishlist);

    if (savedUser) appState.user = JSON.parse(savedUser);
    if (savedCart) appState.cart = JSON.parse(savedCart);
    if (savedWishlist) appState.wishlist = JSON.parse(savedWishlist);
  } catch {
    appState.user = null;
    appState.cart = [];
    appState.wishlist = [];
  }
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toastContainer.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('visible'));

  setTimeout(() => {
    toast.classList.remove('visible');
    setTimeout(() => toast.remove(), 300);
  }, 2800);
}

function getProductById(productId) {
  return appState.productCatalog.find((item) => item.id === productId);
}

function applyFilters(products) {
  const search = appState.searchQuery.toLowerCase();
  let result = products.filter((product) => {
    const matchesCategory = appState.selectedCategory === 'All' || product.category === appState.selectedCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });

  if (appState.sortBy === 'price-asc') {
    result = [...result].sort((a, b) => a.price - b.price);
  } else if (appState.sortBy === 'price-desc') {
    result = [...result].sort((a, b) => b.price - a.price);
  } else if (appState.sortBy === 'rating') {
    result = [...result].sort((a, b) => b.rating - a.rating);
  } else if (appState.sortBy === 'name') {
    result = [...result].sort((a, b) => a.name.localeCompare(b.name));
  }

  return result;
}

function getCartCount() {
  return appState.cart.reduce((total, item) => total + item.quantity, 0);
}

function updateBadges() {
  const cartCount = getCartCount();
  const wishlistCount = appState.wishlist.length;

  cartBadge.textContent = String(cartCount);
  wishlistBadge.textContent = String(wishlistCount);
  cartBadge.classList.toggle('hidden', cartCount === 0);
  wishlistBadge.classList.toggle('hidden', wishlistCount === 0);
}

function addToCart(productId, quantity = 1) {
  const product = getProductById(productId);
  if (!product) return;

  const existing = appState.cart.find((item) => item.productId === productId);
  const nextQuantity = (existing?.quantity || 0) + quantity;

  if (nextQuantity > product.stock) {
    showToast(`Only ${product.stock} left in stock.`, 'error');
    return;
  }

  if (existing) {
    existing.quantity = nextQuantity;
  } else {
    appState.cart.push({ productId, quantity });
  }

  saveState();
  updateBadges();
  showToast(`${product.name} added to cart`);
}

function updateCartQuantity(productId, quantity) {
  const product = getProductById(productId);
  if (!product) return;

  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  if (quantity > product.stock) {
    showToast(`Only ${product.stock} available.`, 'error');
    return;
  }

  const item = appState.cart.find((entry) => entry.productId === productId);
  if (item) {
    item.quantity = quantity;
    saveState();
    updateBadges();
    renderCart();
  }
}

function removeFromCart(productId) {
  appState.cart = appState.cart.filter((item) => item.productId !== productId);
  saveState();
  updateBadges();
  renderCart();
  showToast('Item removed from cart', 'info');
}

function toggleWishlist(productId) {
  const product = getProductById(productId);
  if (!product) return;

  const index = appState.wishlist.indexOf(productId);
  if (index >= 0) {
    appState.wishlist.splice(index, 1);
    showToast(`${product.name} removed from wishlist`, 'info');
  } else {
    appState.wishlist.push(productId);
    showToast(`${product.name} saved to wishlist`);
  }

  saveState();
  updateBadges();

  if (appState.activeProductId === productId) {
    updateWishlistButton(productId);
  }

  if (!views.wishlistPage.classList.contains('hidden')) {
    renderWishlist();
  }
}

function isInWishlist(productId) {
  return appState.wishlist.includes(productId);
}

function updateWishlistButton(productId) {
  const inWishlist = isInWishlist(productId);
  detailAddButton.textContent = inWishlist ? '♥ Saved to wishlist' : '♡ Add to wishlist';
  detailAddButton.classList.toggle('active', inWishlist);
}

async function fetchCategories() {
  try {
    const response = await fetch('/api/categories');
    if (!response.ok) throw new Error('Failed to load categories');
    appState.categories = await response.json();
  } catch {
    appState.categories = ['All', ...new Set(FALLBACK_PRODUCTS.map((product) => product.category))];
  }
}

async function fetchProducts() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('Failed to load products');
    appState.productCatalog = await response.json();
  } catch {
    appState.productCatalog = [...FALLBACK_PRODUCTS];
  }

  appState.products = applyFilters(appState.productCatalog);
}

function getCategories() {
  return appState.categories;
}

function handleSignIn() {
  const email = emailInput.value.trim();
  if (!isValidEmail(email)) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }

  appState.user = { email, name: email.split('@')[0] };
  emailInput.value = '';
  saveState();
  renderHome();
  showView('homePage');
  showToast(`Welcome back, ${appState.user.name}!`);
}

function logout() {
  appState.user = null;
  appState.selectedCategory = 'All';
  appState.searchQuery = '';
  appState.sortBy = 'default';
  searchField.value = '';
  sortSelect.value = 'default';
  saveState();
  showView('signinPage');
}

function renderCategories() {
  categoryList.innerHTML = getCategories()
    .map(
      (category) => `
      <button class="category-pill ${category === appState.selectedCategory ? 'active' : ''}" data-category="${category}" type="button">
        ${category}
      </button>
    `,
    )
    .join('');

  categoryList.querySelectorAll('button[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      appState.selectedCategory = button.dataset.category;
      appState.products = applyFilters(appState.productCatalog);
      renderCategories();
      renderProducts();
    });
  });
}

function renderProducts() {
  const filtered = appState.products;
  resultCount.textContent = `${filtered.length} items`;

  if (filtered.length === 0) {
    productGrid.innerHTML = '<div class="empty-state">No products match your search or selected category.</div>';
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (product) => `
      <article class="product-card">
        <div class="product-image">
          <img src="${product.image}" alt="${product.name}" loading="lazy" />
          ${isInWishlist(product.id) ? '<span class="card-badge">♥ Saved</span>' : ''}
        </div>
        <div class="product-details">
          <span class="product-category">${product.category}</span>
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="product-meta">
            <span class="rating-badge">★ ${product.rating.toFixed(1)}</span>
            <span class="stock-badge">${product.stock} in stock</span>
          </div>
          <div class="product-footer">
            <strong>${formatPrice(product.price)}</strong>
            <div class="product-actions">
              <button class="icon-button wishlist-card-button ${isInWishlist(product.id) ? 'active' : ''}" data-id="${product.id}" type="button" aria-label="Toggle wishlist">
                ${isInWishlist(product.id) ? '♥' : '♡'}
              </button>
              <button class="detail-button" data-id="${product.id}" type="button">View details</button>
            </div>
          </div>
        </div>
      </article>
    `,
    )
    .join('');

  productGrid.querySelectorAll('.detail-button').forEach((button) => {
    button.addEventListener('click', () => showProductDetail(Number(button.dataset.id)));
  });

  productGrid.querySelectorAll('.wishlist-card-button').forEach((button) => {
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleWishlist(Number(button.dataset.id));
      renderProducts();
    });
  });
}

async function refreshCatalog() {
  await Promise.all([fetchCategories(), fetchProducts()]);
  renderCategories();
  renderProducts();
}

function showProductDetail(productId) {
  const product = getProductById(productId);
  if (!product) return;

  appState.activeProductId = productId;
  detailImage.src = product.image;
  detailImage.alt = product.name;
  detailTitle.textContent = product.name;
  detailDescription.textContent = product.description;
  detailCategory.textContent = product.category;
  detailRating.textContent = `★ ${product.rating.toFixed(1)}`;
  detailStock.textContent = product.stock > 0 ? `${product.stock} in stock` : 'Out of stock';
  detailStock.classList.toggle('out-of-stock', product.stock === 0);
  detailPrice.textContent = formatPrice(product.price);
  detailAddCartButton.disabled = product.stock === 0;
  detailAddCartButton.dataset.id = product.id;
  detailAddButton.dataset.id = product.id;
  updateWishlistButton(productId);
  renderRelatedProducts(product);
  showView('detailPage');
}

function renderRelatedProducts(product) {
  const categoryProducts = appState.productCatalog.filter((item) => item.category === product.category);
  const related = categoryProducts.filter((item) => item.id !== product.id);
  const totalInCategory = categoryProducts.length;
  const relatedCount = related.length;

  if (relatedCount === 0) {
    detailRelatedCount.textContent = `${totalInCategory} model${totalInCategory === 1 ? '' : 's'} in ${product.category}`;
    detailRelated.innerHTML = '<div class="empty-state">No other models in this category yet.</div>';
    return;
  }

  detailRelatedCount.textContent = `${relatedCount} of ${totalInCategory} model${totalInCategory === 1 ? '' : 's'} in ${product.category}`;

  detailRelated.innerHTML = related
    .map(
      (item) => `
      <article class="related-card">
        <div class="related-card-image">
          <img src="${item.image}" alt="${item.name}" loading="lazy" />
        </div>
        <div>
          <span class="product-category">${item.category}</span>
          <strong>${item.name}</strong>
          <span class="rating-badge">★ ${item.rating.toFixed(1)}</span>
          <span>${formatPrice(item.price)}</span>
          <button class="related-detail-button" data-id="${item.id}" type="button">See details</button>
        </div>
      </article>
    `,
    )
    .join('');

  detailRelated.querySelectorAll('.related-detail-button').forEach((button) => {
    button.addEventListener('click', () => showProductDetail(Number(button.dataset.id)));
  });
}

function renderHome() {
  const initial = appState.user.name.charAt(0).toUpperCase();
  profileAvatar.textContent = initial;
  profileName.textContent = appState.user.name;
  profileEmail.textContent = appState.user.email;
  updateBadges();
  refreshCatalog();
}

function renderCart() {
  if (appState.cart.length === 0) {
    cartItems.innerHTML = '<div class="empty-state">Your cart is empty. Browse the catalog to add items.</div>';
    cartFooter.classList.add('hidden');
    cartSummary.textContent = '0 items';
    return;
  }

  let subtotal = 0;
  let itemCount = 0;

  cartItems.innerHTML = appState.cart
    .map((entry) => {
      const product = getProductById(entry.productId);
      if (!product) return '';

      const lineTotal = product.price * entry.quantity;
      subtotal += lineTotal;
      itemCount += entry.quantity;

      return `
        <article class="cart-item">
          <img src="${product.image}" alt="${product.name}" />
          <div class="cart-item-info">
            <strong>${product.name}</strong>
            <span>${product.category}</span>
            <strong class="cart-line-price">${formatPrice(lineTotal)}</strong>
          </div>
          <div class="cart-item-controls">
            <div class="quantity-control">
              <button class="qty-button" data-action="decrease" data-id="${product.id}" type="button">−</button>
              <span>${entry.quantity}</span>
              <button class="qty-button" data-action="increase" data-id="${product.id}" type="button">+</button>
            </div>
            <button class="text-button remove-cart-button" data-id="${product.id}" type="button">Remove</button>
          </div>
        </article>
      `;
    })
    .join('');

  cartSummary.textContent = `${itemCount} item${itemCount === 1 ? '' : 's'}`;
  cartTotal.textContent = formatPrice(subtotal);
  cartFooter.classList.remove('hidden');

  cartItems.querySelectorAll('.qty-button').forEach((button) => {
    button.addEventListener('click', () => {
      const productId = Number(button.dataset.id);
      const entry = appState.cart.find((item) => item.productId === productId);
      if (!entry) return;

      const delta = button.dataset.action === 'increase' ? 1 : -1;
      updateCartQuantity(productId, entry.quantity + delta);
    });
  });

  cartItems.querySelectorAll('.remove-cart-button').forEach((button) => {
    button.addEventListener('click', () => removeFromCart(Number(button.dataset.id)));
  });
}

function renderWishlist() {
  const savedProducts = appState.wishlist.map(getProductById).filter(Boolean);
  wishlistSummary.textContent = `${savedProducts.length} saved item${savedProducts.length === 1 ? '' : 's'}`;

  if (savedProducts.length === 0) {
    wishlistItems.innerHTML = '<div class="empty-state">Your wishlist is empty. Tap the heart on any product to save it.</div>';
    return;
  }

  wishlistItems.innerHTML = savedProducts
    .map(
      (product) => `
      <article class="wishlist-card">
        <img src="${product.image}" alt="${product.name}" loading="lazy" />
        <div class="wishlist-card-body">
          <span class="product-category">${product.category}</span>
          <strong>${product.name}</strong>
          <span class="rating-badge">★ ${product.rating.toFixed(1)}</span>
          <strong>${formatPrice(product.price)}</strong>
          <div class="wishlist-card-actions">
            <button class="secondary-button add-cart-from-wishlist" data-id="${product.id}" type="button">Add to cart</button>
            <button class="detail-button" data-id="${product.id}" type="button">View details</button>
            <button class="text-button remove-wishlist-button" data-id="${product.id}" type="button">Remove</button>
          </div>
        </div>
      </article>
    `,
    )
    .join('');

  wishlistItems.querySelectorAll('.add-cart-from-wishlist').forEach((button) => {
    button.addEventListener('click', () => addToCart(Number(button.dataset.id)));
  });

  wishlistItems.querySelectorAll('.detail-button').forEach((button) => {
    button.addEventListener('click', () => showProductDetail(Number(button.dataset.id)));
  });

  wishlistItems.querySelectorAll('.remove-wishlist-button').forEach((button) => {
    button.addEventListener('click', () => toggleWishlist(Number(button.dataset.id)));
  });
}

async function checkout() {
  if (appState.cart.length === 0) {
    showToast('Your cart is empty.', 'error');
    return;
  }

  const items = appState.cart
    .map((entry) => {
      const product = getProductById(entry.productId);
      if (!product) return null;
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: entry.quantity,
      };
    })
    .filter(Boolean);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let order = { id: `ORD-${Date.now()}` };

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: appState.user.email,
        items,
        total,
      }),
    });

    if (response.ok) {
      order = await response.json();
    }
  } catch {
    // Offline checkout still completes locally.
  }

  appState.cart = [];
  saveState();
  updateBadges();
  orderMessage.textContent = `Thanks, ${appState.user.name}! Your order total was ${formatPrice(total)}.`;
  orderId.textContent = `Order ID: ${order.id}`;
  showView('orderPage');
  showToast('Order placed successfully!');
}

signInButton.addEventListener('click', handleSignIn);
emailInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') handleSignIn();
});
logoutButton.addEventListener('click', logout);
searchField.addEventListener('input', (event) => {
  appState.searchQuery = event.target.value.trim();
  appState.products = applyFilters(appState.productCatalog);
  renderProducts();
});
sortSelect.addEventListener('change', (event) => {
  appState.sortBy = event.target.value;
  appState.products = applyFilters(appState.productCatalog);
  renderProducts();
});
backToHome.addEventListener('click', () => showView('homePage'));
backFromCart.addEventListener('click', () => showView('homePage'));
backFromWishlist.addEventListener('click', () => showView('homePage'));
backToShopButton.addEventListener('click', () => showView('homePage'));
cartNavButton.addEventListener('click', () => {
  renderCart();
  showView('cartPage');
});
wishlistNavButton.addEventListener('click', () => {
  renderWishlist();
  showView('wishlistPage');
});
detailAddCartButton.addEventListener('click', () => {
  addToCart(Number(detailAddCartButton.dataset.id));
});
detailAddButton.addEventListener('click', () => {
  toggleWishlist(Number(detailAddButton.dataset.id));
});
checkoutButton.addEventListener('click', checkout);

loadState();
updateBadges();

if (appState.user) {
  renderHome();
  showView('homePage');
} else {
  showView('signinPage');
}
