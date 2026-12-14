/*
 * Shared code used by every page: helpers, login session, prices,
 * the header and footer, popups and messages.
 * Each page also has its own file in js/pages/.
 */

// Demo admin account. Move this to the server when the real database is added.
const ADMIN_EMAIL = 'luqman@gmail.com';
const ADMIN_HASH = '590858880eb8be6ae316ccb62234596036fc1122db9e61c65b2bf5b9d19e6b87';

const SESSION_KEY = 'hr_auth_session_v1';
const GUEST_KEY = 'hr_guest_id_v1';

const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];
const ORDER_STATUSES = ['Pending Payment', 'Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

const CATEGORY_EMOJI = {
  Roti: '🫓', Rice: '🍛', Noodles: '🍜', 'Set Meal': '🍱', Soup: '🍲',
  Western: '🍔', Snacks: '🍟', Dessert: '🍧', Drinks: '🧋', Other: '🍽️'
};
const CATEGORIES = Object.keys(CATEGORY_EMOJI);

/* ---------- Helpers ---------- */
const $ = (selector, root = document) => root.querySelector(selector);

/** Makes user-typed text safe to place inside HTML. */
function esc(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
}

const money = value => `RM${Number(value || 0).toFixed(2)}`;
const round2 = value => Math.round((value + Number.EPSILON) * 100) / 100;

/** YYYY-MM-DD in the visitor's own time zone. */
function localISO(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function formatDate(iso) {
  const date = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso || '-';
  return date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

const cleanPhone = phone => String(phone || '').replace(/[-\s]/g, '');
const isValidPhone = phone => /^01\d{8,9}$/.test(cleanPhone(phone));
const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

async function sha256(text) {
  const buffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

/* ---------- Login session ---------- */
const Session = {
  current() {
    try {
      const session = JSON.parse(sessionStorage.getItem(SESSION_KEY));
      return session?.role ? session : null;
    } catch {
      return null;
    }
  },
  set(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  },
  clear() {
    sessionStorage.removeItem(SESSION_KEY);
  },
  isAdmin() {
    return this.current()?.role === 'admin';
  }
};

function guestId() {
  let id = localStorage.getItem(GUEST_KEY);
  if (!id) {
    id = `GST-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

/** Fields that record who created a booking or order. */
function ownerFields() {
  const user = Session.current();
  return { userId: user?.id || '', userRole: user?.role || 'guest', guestId: user ? '' : guestId() };
}

/** Admins see everything; customers and guests only see their own records. */
function isMine(record) {
  const user = Session.current();
  if (user?.role === 'admin') return true;
  if (!user) return Boolean(record.guestId) && record.guestId === guestId();
  if (record.userId) return record.userId === user.id;
  // Older records were saved without an owner, so match on contact details.
  const sameEmail = user.email && String(record.email || '').toLowerCase() === user.email.toLowerCase();
  const samePhone = user.phone && cleanPhone(record.phone) === cleanPhone(user.phone);
  return Boolean(sameEmail || samePhone);
}

/* ---------- Prices and payment ---------- */
const Pricing = {
  booking(guests, discounted) {
    const deposit = guests * 1;
    const discount = discounted ? round2(deposit * 0.10) : 0;
    const serviceFee = round2((deposit - discount) * 0.03);
    return { deposit, tableFee: 0, subtotal: deposit, discount, serviceFee, total: round2(deposit - discount + serviceFee) };
  },
  order(items, method, discounted) {
    const subtotal = round2(items.reduce((sum, item) => sum + item.lineTotal, 0));
    const discount = discounted ? round2(subtotal * 0.10) : 0;
    const serviceFee = round2((subtotal - discount) * 0.03);
    const deliveryFee = method === 'Delivery' && subtotal > 0 ? 2 : 0;
    return { subtotal, discount, serviceFee, deliveryFee, total: round2(subtotal - discount + serviceFee + deliveryFee) };
  }
};

const isPaid = status => ['paid', 'paid (demo)', 'completed payment'].includes(String(status || '').trim().toLowerCase());
const paymentUrl = (type, id) => `payment-demo.html?type=${type}&id=${encodeURIComponent(id)}`;

/** Money actually received so far. Older records only have a "paid" status. */
const amountReceived = record => Number(record.amountPaid ?? (isPaid(record.paymentStatus) ? record.total : 0));
const amountDue = record => round2(Math.max(Number(record.total) - amountReceived(record), 0));

/** Marks a booking or order as paid (demo). */
function markPaid(table, record, method) {
  const changes = { paymentStatus: 'Paid (Demo)', amountPaid: record.total, paymentMethod: method, paidAt: new Date().toISOString() };
  if (table === 'orders' && record.status === 'Pending Payment') changes.status = 'Pending';
  return DB.update(table, record.id, changes);
}

function bookingEmailHref(booking) {
  const subject = `Haji Ramlah Booking Confirmation ${booking.id}`;
  const body = [
    `Hello ${booking.customerName},`, '',
    'Your booking request has been recorded.', '',
    `Booking ID: ${booking.id}`,
    `Date: ${booking.date}`,
    `Time: ${booking.time} (${booking.slotType})`,
    `Guests: ${booking.guests}`,
    `Seating Preference: ${booking.tableType}`,
    `Estimated Total: ${money(booking.total)}`,
    `Status: ${booking.status}`, '',
    'Thank you,', 'Haji Ramlah'
  ].join('\n');
  return `mailto:${encodeURIComponent(booking.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* ---------- Small HTML pieces ---------- */
function badge(label) {
  const tones = {
    Pending: 'warn', 'Pending Payment': 'warn', Unpaid: 'warn',
    Confirmed: 'ok', Ready: 'ok', 'Paid (Demo)': 'ok', Paid: 'ok',
    Preparing: 'info', Completed: 'info', 'Pay at Counter': 'info',
    Cancelled: 'bad'
  };
  return `<span class="badge ${tones[label] || ''}">${esc(label)}</span>`;
}

/** A grid of label and value boxes. Pass an array of [label, value] pairs. */
function detailGrid(pairs) {
  const boxes = pairs.map(([label, value]) => `<div class="detail"><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`);
  return `<div class="details">${boxes.join('')}</div>`;
}

function dishCard(item, footer, extraClass = '') {
  return `
    <article class="card dish ${extraClass}">
      <div class="dish-top">
        <span class="icon-tile" aria-hidden="true">${esc(item.emoji || CATEGORY_EMOJI[item.category] || '🍽️')}</span>
        <div><h3>${esc(item.name)}</h3><span class="dish-category">${esc(item.category)}</span></div>
      </div>
      <p>${esc(item.desc)}</p>
      <div class="dish-foot">${footer}</div>
    </article>`;
}

function filterDishes(items, term, category) {
  const query = term.trim().toLowerCase();
  return items.filter(item =>
    (category === 'All' || item.category === category) &&
    `${item.name} ${item.category} ${item.desc}`.toLowerCase().includes(query));
}

function renderCategoryChips(container, items, active, onPick) {
  const used = new Set(items.map(item => item.category));
  const categories = ['All', ...CATEGORIES.filter(name => used.has(name))];
  container.innerHTML = categories.map(name =>
    `<button type="button" class="chip ${name === active ? 'active' : ''}" aria-pressed="${name === active}" data-category="${esc(name)}">${esc(name)}</button>`
  ).join('');
  container.onclick = event => {
    const chip = event.target.closest('[data-category]');
    if (chip) onPick(chip.dataset.category);
  };
}

/* ---------- Forms ---------- */
/** Fills the customer's saved details into empty fields. */
function prefill(selectors) {
  const user = Session.current();
  if (user?.role !== 'user') return;
  Object.entries(selectors).forEach(([key, selector]) => {
    const field = $(selector);
    if (field && !field.value) field.value = user[key] || '';
  });
}

/**
 * The "I have a Student ID" option. A saved Student ID is applied automatically.
 * Call apply() again after resetting the form.
 */
function studentDiscount({ checkbox, wrap, input, note, onChange }) {
  const user = Session.current();
  const saved = user?.role === 'user' ? String(user.studentId || '').trim() : '';

  function apply() {
    if (saved) {
      checkbox.checked = true;
      input.value = saved;
      note.textContent = `Student discount applied automatically using your saved ID (${saved}).`;
    }
    checkbox.closest('.check').classList.toggle('hidden', Boolean(saved));
    note.classList.toggle('hidden', !saved);
    wrap.classList.toggle('hidden', Boolean(saved) || !checkbox.checked);
    input.required = !saved && checkbox.checked;
    if (!checkbox.checked) input.value = '';
    onChange();
  }

  checkbox.addEventListener('change', apply);
  input.addEventListener('input', onChange);

  return {
    apply,
    wanted: () => checkbox.checked,
    studentId: () => (checkbox.checked ? input.value.trim() : '')
  };
}

/* ---------- Messages and popups ---------- */
function toast(message, type = 'info') {
  let stack = $('.toasts');
  if (!stack) {
    stack = document.createElement('div');
    stack.className = 'toasts';
    stack.setAttribute('role', 'status');
    document.body.appendChild(stack);
  }
  const item = document.createElement('div');
  item.className = `toast ${type}`;
  item.textContent = message;
  stack.appendChild(item);
  setTimeout(() => item.remove(), 4000);
}

/**
 * A popup with Cancel and Confirm buttons. Resolves to the values of any form
 * fields inside `body`, or to null if the visitor cancels.
 */
function openModal({ title, message = '', body = '', confirmText = 'Confirm', danger = false }) {
  return new Promise(resolve => {
    const dialog = document.createElement('dialog');
    dialog.className = 'modal';
    dialog.innerHTML = `
      <form method="dialog">
        <h2>${esc(title)}</h2>
        ${message ? `<p class="muted">${esc(message)}</p>` : ''}
        ${body}
        <div class="modal-actions">
          <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" value="ok">${esc(confirmText)}</button>
          <button class="btn btn-outline" value="cancel" formnovalidate>Cancel</button>
        </div>
      </form>`;
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      const values = dialog.returnValue === 'ok' ? Object.fromEntries(new FormData($('form', dialog))) : null;
      dialog.remove();
      resolve(values);
    });
    document.body.appendChild(dialog);
    dialog.showModal();
  });
}

/* ---------- Header and footer ---------- */
function renderLayout() {
  const header = $('#siteHeader');
  const footer = $('#siteFooter');
  const page = document.body.dataset.page;
  const session = Session.current();

  const links = [
    ['home', 'home.html', 'Home'],
    ['menu', 'menu.html', 'Menu'],
    ['order', 'order.html', 'Order Online'],
    ['booking', 'booking.html', 'Book a Table'],
    ['myBookings', 'my-bookings.html', 'My Bookings'],
    ['faq', 'faq.html', 'FAQ']
  ];
  if (session?.role === 'admin') links.push(['admin', 'admin.html', 'Dashboard']);

  const account = session
    ? `<span class="nav-user">Hi, ${esc(session.name || 'there')}</span>
       <button class="btn btn-outline btn-sm" type="button" data-logout>Log out</button>`
    : `<a class="btn btn-outline btn-sm" href="login.html">Log in</a>
       <a class="btn btn-primary btn-sm" href="register.html">Register</a>`;

  header.innerHTML = `
    <div class="header-inner">
      <a class="brand" href="${session ? 'home.html' : 'index.html'}"><span class="brand-mark" aria-hidden="true">HR</span>Haji Ramlah</a>
      <button class="btn btn-outline btn-sm nav-toggle" type="button" aria-expanded="false" aria-controls="mainNav">☰ Menu</button>
      <nav class="nav" id="mainNav">
        ${links.map(([key, href, label]) => `<a class="nav-link ${key === page ? 'active' : ''}" href="${href}">${label}</a>`).join('')}
        <div class="nav-account">${account}</div>
      </nav>
    </div>`;

  const toggle = $('.nav-toggle', header);
  toggle.addEventListener('click', () => {
    const open = $('.nav', header).classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  $('[data-logout]', header)?.addEventListener('click', () => {
    Session.clear();
    location.href = 'login.html';
  });

  footer.innerHTML = `
    <div class="footer-inner">
      <span>© 2026 Haji Ramlah Table Booking System · Prototype for ISP250/ITS332</span>
      <nav>
        <a class="btn btn-soft btn-sm" href="mtc.html">Meet the crew</a>
        <a href="faq.html">FAQ</a>
        <a href="system.html">System demo</a>
        <a href="${session?.role === 'admin' ? 'admin.html' : 'admin-login.html'}">Admin</a>
      </nav>
    </div>`;
}

renderLayout();
