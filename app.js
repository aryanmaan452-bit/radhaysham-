const query = (selector) => document.querySelector(selector);
const root = document.documentElement;
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const theme = query('.theme');

function readStorage(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage may be disabled. */ }
}

function applyTheme() {
  const current = readStorage('radhysham-theme') || (systemDark.matches ? 'dark' : 'light');
  root.dataset.theme = current;
  theme.setAttribute('aria-pressed', String(current === 'dark'));
}
applyTheme();
systemDark.addEventListener('change', applyTheme);
theme.addEventListener('click', () => {
  const current = root.dataset.theme === 'dark' ? 'light' : 'dark';
  writeStorage('radhysham-theme', current);
  root.dataset.theme = current;
  theme.setAttribute('aria-pressed', String(current === 'dark'));
});

const menu = query('.menu');
const nav = query('#nav');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (event) => { if (event.target.closest('a')) toggleMenu(false); });

const slides = [
  ['Purity in', 'every flame.', 'Premium cotton wicks for everyday rituals, sacred occasions and bulk requirements.', '#de89142b', 1],
  ['Made with', 'premium cotton.', 'Cotton wicks manufactured and sold under our own brand.', '#e4bd6c35', 1.12],
  ['Quality meets', 'affordability.', 'Cotton wicks for everyday use and bulk orders.', '#b98d6232', 1.06],
  ['For every', 'sacred occasion.', 'For homes, temples and organisations that need cotton wicks.', '#f39b4f40', 1.17],
];
let slide = 0;
const hero = query('.hero');
const heroCopy = query('.hero-copy');
function moveSlide(direction) {
  slide = (slide + direction + slides.length) % slides.length;
  const [title, emphasis, description, glow, zoom] = slides[slide];
  const heading = query('#hero-title');
  const line = document.createElement('em');
  line.textContent = emphasis;
  heading.replaceChildren(title, document.createElement('br'), line);
  query('#hero-description').textContent = description;
  query('#slide-count').textContent = String(slide + 1).padStart(2, '0') + ' / 04';
  hero.style.setProperty('--glow', glow);
  hero.style.setProperty('--zoom', zoom);
  heroCopy.style.setProperty('--direction', direction > 0 ? '24px' : '-24px');
  heroCopy.classList.remove('enter');
  void heroCopy.offsetWidth;
  heroCopy.classList.add('enter');
}
query('#prev').addEventListener('click', () => moveSlide(-1));
query('#next').addEventListener('click', () => moveSlide(1));
hero.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  moveSlide(event.key === 'ArrowRight' ? 1 : -1);
});
let startTouch;
hero.addEventListener('touchstart', ({ touches }) => { startTouch = touches[0]; }, { passive: true });
hero.addEventListener('touchend', ({ changedTouches }) => {
  if (!startTouch) return;
  const dx = changedTouches[0].clientX - startTouch.clientX;
  const dy = changedTouches[0].clientY - startTouch.clientY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) moveSlide(dx < 0 ? 1 : -1);
  startTouch = null;
}, { passive: true });
hero.addEventListener('pointermove', (event) => {
  if (reducedMotion.matches || event.pointerType !== 'mouse') return;
  hero.style.setProperty('--mx', (event.offsetX / hero.clientWidth - .5) * 10 + 'px');
  hero.style.setProperty('--my', (event.offsetY / hero.clientHeight - .5) * 10 + 'px');
});
hero.addEventListener('pointerleave', () => {
  hero.style.removeProperty('--mx');
  hero.style.removeProperty('--my');
});
const material = query('.material');
let scrollScheduled = false;
window.addEventListener('scroll', () => {
  if (scrollScheduled || reducedMotion.matches) return;
  scrollScheduled = true;
  requestAnimationFrame(() => {
    const bounds = material.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (innerHeight - bounds.top) / (innerHeight + bounds.height)));
    material.style.setProperty('--material-scale', 1 + progress * .14);
    scrollScheduled = false;
  });
}, { passive: true });

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  if (className) node.className = className;
  return node;
}

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const catalog = new Map(products.map((product) => [product.id, product]));
const bag = query('#cart');
const quick = query('#quick-view');
let cart = new Map();

function available(product) {
  return Number.isSafeInteger(product?.pricePaise) && product.pricePaise >= 0;
}

function loadCart() {
  let saved;
  try { saved = JSON.parse(readStorage('radhysham-cart') || '{}'); } catch { saved = {}; }
  cart = new Map(Object.entries(saved || {}).filter(([id, quantity]) =>
    available(catalog.get(id)) && Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 999));
}

function productImage(product) {
  const img = element('img');
  img.src = product.image;
  img.alt = product.name;
  img.loading = 'lazy';
  return img;
}

function dialogHeading(id, label, dialog) {
  const heading = element('div', undefined, 'dialog-head');
  const title = element('h2', label);
  title.id = id;
  const close = element('button', '×', 'round');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close product details');
  close.addEventListener('click', () => dialog.close());
  heading.append(title, close);
  return heading;
}

function saveCart() {
  writeStorage('radhysham-cart', JSON.stringify(Object.fromEntries(cart)));
  renderCart();
}

function renderCart() {
  const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  const badge = query('#cart-count');
  badge.textContent = count;
  badge.hidden = count === 0;
  query('.cart-open').setAttribute('aria-label', count ? 'Shopping bag, ' + count + ' items' : 'Shopping bag');
  const items = query('#cart-items');
  items.replaceChildren();
  query('#cart-bottom').hidden = count === 0;
  if (!count) {
    items.append(element('p', 'Your shopping bag is empty.'));
    return;
  }

  let subtotal = 0;
  for (const [id, quantity] of cart) {
    const product = catalog.get(id);
    subtotal += product.pricePaise * quantity;
    const row = element('div', undefined, 'cart-row');
    const name = element('div', product.name);
    const field = element('input');
    field.type = 'number';
    field.min = '1';
    field.max = '999';
    field.value = quantity;
    field.setAttribute('aria-label', 'Quantity for ' + product.name);
    field.addEventListener('change', () => {
      if (!field.value || !field.checkValidity()) { field.value = quantity; return; }
      cart.set(id, field.valueAsNumber);
      saveCart();
      const updatedFields = [...items.querySelectorAll('input')];
      updatedFields.find((input) => input.getAttribute('aria-label') === field.getAttribute('aria-label'))?.focus();
    });
    const remove = element('button', 'Remove');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Remove ' + product.name);
    remove.addEventListener('click', () => {
      cart.delete(id);
      saveCart();
      (items.querySelector('button') || query('#cart [data-close]')).focus();
    });
    name.append(element('div', money.format(product.pricePaise / 100)), field);
    row.append(productImage(product), name, remove);
    items.append(row);
  }
  query('#cart-total').textContent = 'Subtotal ' + money.format(subtotal / 100);
}

function openProduct(product) {
  const controls = element('div', undefined, 'quick-controls');
  const quote = element('a', 'Request Bulk Quote', 'gold');
  quote.href = '#bulk';
  quote.addEventListener('click', () => {
    quick.close();
    query('#requirement').value = product.name;
  });
  const details = [product.packaging, product.specifications].filter(Boolean);
  const extra = details.map((detail) => element('p', detail));
  quick.className = 'quick';
  quick.replaceChildren(dialogHeading('quick-title', product.name, quick), productImage(product), ...extra, controls);
  if (available(product)) {
    const label = element('label', 'Quantity');
    const quantity = element('input');
    quantity.type = 'number';
    quantity.min = '1';
    quantity.max = '999';
    quantity.value = '1';
    label.append(quantity);

    const add = element('button', 'Add to Cart', 'gold');
    const buy = element('button', 'Buy', 'gold');
    const addToCart = () => {
      if (!quantity.value || !quantity.reportValidity()) return;
      cart.set(product.id, Math.min(999, (cart.get(product.id) || 0) + quantity.valueAsNumber));
      saveCart();
      quick.close();
      bag.showModal();
    };
    add.addEventListener('click', addToCart);
    buy.addEventListener('click', addToCart);
    controls.append(label, add, buy);
    controls.before(element('p', money.format(product.pricePaise / 100)));
  }
  controls.append(quote);
  quick.showModal();
}
loadCart();
renderCart();
window.addEventListener('storage', (event) => {
  if (event.key === 'radhysham-cart') { loadCart(); renderCart(); }
  if (event.key === 'radhysham-theme') applyTheme();
});
query('.cart-open').addEventListener('click', () => bag.showModal());
query('#cart [data-close]').addEventListener('click', () => bag.close());

async function post(endpoint, payload) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    credentials: 'same-origin',
  });
  if (!response.ok) throw new Error('Request failed');
  return response.json();
}
const checkout = query('#checkout');
checkout.addEventListener('click', async () => {
  const status = query('#checkout-status');
  if (!checkoutEndpoint) { status.textContent = 'Online checkout is currently unavailable.'; return; }
  checkout.disabled = true;
  try {
    const result = await post(checkoutEndpoint, {
      items: [...cart].map(([id, quantity]) => ({ id, quantity })),
    });
    const url = new URL(result.checkoutUrl);
    if (url.protocol !== 'https:') throw new Error('Expected a secure checkout link');
    location.assign(url.href);
  } catch {
    status.textContent = 'Checkout could not be opened. Please try again.';
  } finally {
    checkout.disabled = false;
  }
});

const rail = query('#rail');
if (products.length) {
  query('#catalog-empty').hidden = true;
  query('#catalog-ui').hidden = false;
  for (const product of products) {
    const card = element('button', undefined, 'product');
    card.type = 'button';
    card.append(productImage(product), element('strong', product.name));
    if (available(product)) card.append(element('span', money.format(product.pricePaise / 100)));
    card.addEventListener('click', (event) => { if (event.detail === 0 || !dragged) openProduct(product); });
    rail.append(card);
  }
}
const railProgress = query('#rail-progress');
function updateRail() {
  railProgress.max = Math.max(1, rail.scrollWidth - rail.clientWidth);
  railProgress.value = rail.scrollLeft;
}
rail.addEventListener('scroll', updateRail, { passive: true });
addEventListener('resize', updateRail);
updateRail();
query('#rail-prev').addEventListener('click', () => rail.scrollBy({ left: -300 }));
query('#rail-next').addEventListener('click', () => rail.scrollBy({ left: 300 }));
let drag;
let dragged = false;
rail.addEventListener('pointerdown', (event) => {
  dragged = false;
  if (event.pointerType === 'mouse' && event.button === 0) {
    drag = { x: event.clientX, left: rail.scrollLeft, id: event.pointerId, lastX: event.clientX, time: event.timeStamp, velocity: 0 };
  }
});
rail.addEventListener('dragstart', (event) => event.preventDefault());
rail.addEventListener('pointermove', (event) => {
  if (drag?.id !== event.pointerId || Math.abs(event.clientX - drag.x) < 6 && !dragged) return;
  dragged = true;
  rail.setPointerCapture(event.pointerId);
  rail.classList.add('dragging');
  rail.scrollLeft = drag.left - (event.clientX - drag.x);
  drag.velocity = (drag.lastX - event.clientX) / Math.max(1, event.timeStamp - drag.time);
  drag.lastX = event.clientX;
  drag.time = event.timeStamp;
});
function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  if (dragged && event.type === 'pointerup' && !reducedMotion.matches && event.timeStamp - drag.time < 100) {
    rail.scrollBy({ left: Math.max(-300, Math.min(300, drag.velocity * 150)), behavior: 'smooth' });
  }
  rail.classList.remove('dragging');
  drag = undefined;
}
rail.addEventListener('pointerup', endDrag);
rail.addEventListener('pointercancel', endDrag);

for (const { label, href } of businessContacts) {
  const link = element('a', label);
  link.href = href;
  query('#contact-links').append(link);
}

const form = query('#quote-form');
const quoteButton = query('#quote-submit');
if (quoteEndpoint) {
  query('#quote-note').textContent = 'Tell us what you need and submit your inquiry to RadheySham.';
  quoteButton.textContent = 'Submit Inquiry';
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
  const status = query('#quote-status');
  if (!values.name || !values.product) {
    status.textContent = 'Enter your name and product requirement.';
    return;
  }
  if (!quoteEndpoint) {
    const labels = { name: 'Full name', organisation: 'Organisation', email: 'Email', phone: 'Phone', product: 'Product requirement', quantity: 'Quantity', message: 'Message' };
    const file = new Blob(['RadheySham bulk quote inquiry\n\n', ...Object.entries(values).map(([key, value]) => labels[key] + ': ' + value + '\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const link = element('a');
    link.href = url;
    link.download = 'radhysham-bulk-quote.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Download started. Your inquiry has not been sent.';
    return;
  }

  quoteButton.disabled = true;
  try {
    const result = await post(quoteEndpoint, values);
    if (result.received !== true) throw new Error('Missing confirmation');
    status.textContent = 'RadheySham received your inquiry.';
    form.reset();
  } catch {
    status.textContent = 'The inquiry could not be confirmed. Please try again.';
  } finally {
    quoteButton.disabled = false;
  }
});
