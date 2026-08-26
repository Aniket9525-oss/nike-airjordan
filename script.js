/**
 * NIKE AIR JORDAN — INTERACTIVE SHOP & EXPERIENCE SCRIPT
 * Engineered by Aniket (Aniket9525-oss)
 */

document.addEventListener('DOMContentLoaded', () => {
  initColorwaySwitcher();
  init3DTilt();
  initSizeSelectors();
  initCart();
  initModals();
  initCategoryFilters();
  initSearch();
});

/* ==========================================================================
   1. HERO COLORWAY SWITCHER
   ========================================================================== */
function initColorwaySwitcher() {
  const colorDots = document.querySelectorAll('.color-dot');
  const heroImg = document.getElementById('hero-sneaker-img');
  const heroGlow = document.getElementById('hero-glow');
  const colorNameLabel = document.getElementById('selected-color-name');
  const heroPrice = document.getElementById('hero-price');
  const body = document.body;

  colorDots.forEach(dot => {
    dot.addEventListener('click', () => {
      // Remove active from all dots
      colorDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');

      const color = dot.getAttribute('data-color');
      const imgUrl = dot.getAttribute('data-image');
      const name = dot.getAttribute('data-name');
      const price = dot.getAttribute('data-price');
      const glow = dot.getAttribute('data-glow');

      // Update Body Theme
      body.className = `theme-${color}`;

      // Update Label & Price
      if (colorNameLabel) colorNameLabel.textContent = `${name} Edition`;
      if (heroPrice) heroPrice.textContent = `${price}.00`;

      // Update Glow Effect
      if (heroGlow) heroGlow.style.background = glow;

      // Animate Image Transition
      if (heroImg) {
        heroImg.style.opacity = '0';
        heroImg.style.transform = 'scale(0.85) rotate(-20deg)';
        setTimeout(() => {
          heroImg.src = imgUrl;
          heroImg.style.opacity = '1';
          heroImg.style.transform = 'scale(1) rotate(-15deg)';
        }, 200);
      }
    });
  });
}

/* ==========================================================================
   2. 3D PERSPECTIVE TILT (Hero & Cards)
   ========================================================================== */
function init3DTilt() {
  const heroStage = document.getElementById('sneaker-3d-stage');
  
  if (heroStage && window.innerWidth > 992) {
    window.addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX - innerWidth / 2) / 30;
      const y = (e.clientY - innerHeight / 2) / 30;

      heroStage.style.transform = `rotateY(${x}deg) rotateX(${-y}deg)`;
    });
  }

  // Cards tilt on hover
  const tiltCards = document.querySelectorAll('[data-tilt]');
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      const rotateX = -(y / rect.height) * 12;
      const rotateY = (x / rect.width) * 12;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  });
}

/* ==========================================================================
   3. SIZE SELECTORS
   ========================================================================== */
let selectedHeroSize = "9.0";

function initSizeSelectors() {
  const sizeChips = document.querySelectorAll('.size-chip');
  sizeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      sizeChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      selectedHeroSize = chip.getAttribute('data-size');
      showToast(`Selected Size: US Men ${selectedHeroSize}`);
    });
  });
}

/* ==========================================================================
   4. SHOPPING BAG & CART STATE MANAGEMENT
   ========================================================================== */
let cart = JSON.parse(localStorage.getItem('jordan_cart') || '[]');

function initCart() {
  const cartBtn = document.getElementById('cart-btn');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartClose = document.getElementById('cart-close');
  const continueShopping = document.getElementById('continue-shopping');
  const heroAddBagBtn = document.getElementById('hero-add-bag');
  const checkoutBtn = document.getElementById('checkout-btn');

  // Open Cart
  if (cartBtn && cartOverlay) {
    cartBtn.addEventListener('click', () => {
      cartOverlay.classList.add('active');
      renderCart();
    });
  }

  // Close Cart
  const closeCart = () => cartOverlay && cartOverlay.classList.remove('active');
  if (cartClose) cartClose.addEventListener('click', closeCart);
  if (continueShopping) continueShopping.addEventListener('click', closeCart);
  if (cartOverlay) {
    cartOverlay.addEventListener('click', (e) => {
      if (e.target === cartOverlay) closeCart();
    });
  }

  // Add from Hero
  if (heroAddBagBtn) {
    heroAddBagBtn.addEventListener('click', () => {
      const activeDot = document.querySelector('.color-dot.active');
      const name = `Air Jordan 1 Retro (${activeDot ? activeDot.getAttribute('data-name') : 'Chicago'})`;
      const price = parseFloat(activeDot ? activeDot.getAttribute('data-price').replace('$', '') : '180');
      const img = activeDot ? activeDot.getAttribute('data-image') : 'assets/jordan1-chicago.png';

      addToCart({
        id: `hero-aj1-${activeDot ? activeDot.getAttribute('data-color') : 'chicago'}-${selectedHeroSize}`,
        name: `${name} - Size ${selectedHeroSize}`,
        price: price,
        img: img,
        qty: 1
      });
    });
  }

  // Add from Cards
  document.querySelectorAll('.add-card-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const name = btn.getAttribute('data-name');
      const price = parseFloat(btn.getAttribute('data-price'));
      const img = btn.getAttribute('data-img');

      addToCart({
        id: id,
        name: name,
        price: price,
        img: img,
        qty: 1
      });
    });
  });

  // Checkout
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Your bag is empty! Select a pair to proceed.');
        return;
      }
      showToast('🎉 Order Placed Successfully! Defy Gravity with Air Jordan.');
      cart = [];
      saveCart();
      renderCart();
      setTimeout(closeCart, 1200);
    });
  }

  updateCartBadge();
}

function addToCart(item) {
  const existing = cart.find(i => i.id === item.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push(item);
  }

  saveCart();
  updateCartBadge();
  showToast(`Added ${item.name} to your bag! 👟`);

  const cartOverlay = document.getElementById('cart-overlay');
  if (cartOverlay) {
    cartOverlay.classList.add('active');
    renderCart();
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartBadge();
  renderCart();
  showToast('Item removed from bag');
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }

  saveCart();
  updateCartBadge();
  renderCart();
}

function saveCart() {
  localStorage.setItem('jordan_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  const count = cart.reduce((acc, item) => acc + item.qty, 0);
  if (badge) badge.textContent = count;
}

function renderCart() {
  const itemsContainer = document.getElementById('cart-items');
  const subtotalEl = document.getElementById('cart-subtotal');
  const totalEl = document.getElementById('cart-total');
  const shippingText = document.getElementById('shipping-bar-text');
  const shippingProgress = document.getElementById('shipping-progress');
  const itemsCountBadge = document.getElementById('cart-items-count');

  const totalItems = cart.reduce((acc, i) => acc + i.qty, 0);
  if (itemsCountBadge) itemsCountBadge.textContent = `(${totalItems} items)`;

  if (cart.length === 0) {
    if (itemsContainer) {
      itemsContainer.innerHTML = `
        <div class="empty-cart-state">
          <img src="assets/jordan-logo.png" alt="Empty Bag" class="empty-cart-icon" />
          <p>Your shopping bag is empty.</p>
          <button class="btn-secondary" id="continue-shopping-inline">EXPLORE JORDANS</button>
        </div>
      `;
      const continueBtn = document.getElementById('continue-shopping-inline');
      if (continueBtn) {
        continueBtn.addEventListener('click', () => {
          document.getElementById('cart-overlay').classList.remove('active');
        });
      }
    }
    if (subtotalEl) subtotalEl.textContent = '$0.00';
    if (totalEl) totalEl.textContent = '$0.00';
    if (shippingProgress) shippingProgress.style.width = '0%';
    if (shippingText) shippingText.textContent = 'Add $150.00 more for FREE SHIPPING';
    return;
  }

  // Calculate totals
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const freeShippingThreshold = 150;
  const remaining = freeShippingThreshold - subtotal;
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  if (shippingProgress) shippingProgress.style.width = `${progress}%`;
  if (shippingText) {
    if (remaining <= 0) {
      shippingText.textContent = '🎉 YOU QUALIFIED FOR FREE EXPRESS SHIPPING!';
    } else {
      shippingText.textContent = `Add $${remaining.toFixed(2)} more for FREE SHIPPING`;
    }
  }

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${subtotal.toFixed(2)}`;

  // Render items list
  if (itemsContainer) {
    itemsContainer.innerHTML = cart.map(item => `
      <div class="cart-item-card">
        <img src="${item.img}" alt="${item.name}" class="cart-item-img" />
        <div class="cart-item-details">
          <div>
            <h4 class="cart-item-title">${item.name}</h4>
            <span class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</span>
          </div>
          <div class="cart-item-actions">
            <div class="qty-control">
              <button class="qty-btn" onclick="changeQty('${item.id}', -1)">-</button>
              <span>${item.qty}</span>
              <button class="qty-btn" onclick="changeQty('${item.id}', 1)">+</button>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">REMOVE</button>
          </div>
        </div>
      </div>
    `).join('');
  }
}

// Make functions global for inline onclick handlers
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;

/* ==========================================================================
   5. MODALS & SEARCH
   ========================================================================== */
function initModals() {
  const sizeModal = document.getElementById('size-modal');
  const openSizeBtns = [
    document.getElementById('open-size-modal'),
    document.getElementById('size-guide-btn'),
    document.getElementById('footer-size-link')
  ];
  const closeSizeModal = document.getElementById('close-size-modal');

  openSizeBtns.forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        sizeModal.classList.add('active');
      });
    }
  });

  if (closeSizeModal && sizeModal) {
    closeSizeModal.addEventListener('click', () => sizeModal.classList.remove('active'));
    sizeModal.addEventListener('click', (e) => {
      if (e.target === sizeModal) sizeModal.classList.remove('active');
    });
  }

  // Close modals on Escape key
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (sizeModal) sizeModal.classList.remove('active');
      const cartOverlay = document.getElementById('cart-overlay');
      if (cartOverlay) cartOverlay.classList.remove('active');
      const searchOverlay = document.getElementById('search-overlay');
      if (searchOverlay) searchOverlay.classList.remove('active');
    }
  });
}

function initSearch() {
  const searchBtn = document.getElementById('search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const closeSearch = document.getElementById('close-search');
  const searchInput = document.getElementById('search-input');

  if (searchBtn && searchOverlay) {
    searchBtn.addEventListener('click', () => {
      searchOverlay.classList.add('active');
      setTimeout(() => searchInput && searchInput.focus(), 100);
    });
  }

  if (closeSearch && searchOverlay) {
    closeSearch.addEventListener('click', () => searchOverlay.classList.remove('active'));
    searchOverlay.addEventListener('click', (e) => {
      if (e.target === searchOverlay) searchOverlay.classList.remove('active');
    });
  }

  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const query = searchInput.value.trim().toLowerCase();
        if (query) {
          searchOverlay.classList.remove('active');
          showToast(`Filtered results for: "${query}"`);
          const collectionSection = document.getElementById('collection');
          if (collectionSection) collectionSection.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  }
}

/* ==========================================================================
   6. CATEGORY FILTER TABS
   ========================================================================== */
function initCategoryFilters() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('#collection-grid .product-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.9)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}

/* ==========================================================================
   7. TOAST NOTIFICATIONS
   ========================================================================== */
let toastTimeout;
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2800);
}

