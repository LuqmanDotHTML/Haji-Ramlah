const STORAGE_KEYS = {
  menu: 'hr_menu_items_bistro_v2',
  slots: 'hr_time_slots_7am_8pm_v1',
  bookings: 'hr_bookings_v3',
  orders: 'hr_online_orders_v1',
  users: 'hr_users_v1',
  authSession: 'hr_auth_session_v1',
  guestId: 'hr_guest_id_v1',
  session: 'hr_admin_session_v3'
};

const ADMIN_EMAIL = 'luqman@gmail.com';
const ADMIN_HASH = '590858880eb8be6ae316ccb62234596036fc1122db9e61c65b2bf5b9d19e6b87';
let selectedSlot = null;
let visibleSlotCount = 8;

const money = (value) => `RM${Number(value || 0).toFixed(2)}`;
const page = document.body.dataset.page;

function getData(key, fallback = []) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; }
  catch { return fallback; }
}
function setData(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function seedDatabase() {
  if (!localStorage.getItem(STORAGE_KEYS.menu)) {
    setData(STORAGE_KEYS.menu, [
      { id: 'M001', name: 'Roti Canai', category: 'Roti', price: 1.80, emoji: '🫓', desc: 'Classic mamak-style roti canai served with dhal and curry.' },
      { id: 'M002', name: 'Roti Telur', category: 'Roti', price: 2.80, emoji: '🍳', desc: 'Crispy roti with egg, served hot with curry gravy.' },
      { id: 'M003', name: 'Roti Cheese', category: 'Roti', price: 3.50, emoji: '🧀', desc: 'Soft roti with melted cheese for a simple bistro snack.' },
      { id: 'M004', name: 'Roti Boom', category: 'Roti', price: 3.20, emoji: '🍯', desc: 'Sweet buttery roti with condensed milk and sugar.' },
      { id: 'M005', name: 'Tosai Garing', category: 'Roti', price: 2.50, emoji: '🥞', desc: 'Crispy tosai served with chutney, dhal and curry.' },

      { id: 'M006', name: 'Nasi Lemak Biasa', category: 'Rice', price: 3.50, emoji: '🍚', desc: 'Simple nasi lemak with sambal, egg, anchovies and cucumber.' },
      { id: 'M007', name: 'Nasi Lemak Ayam Goreng', category: 'Rice', price: 7.50, emoji: '🍗', desc: 'Nasi lemak served with crispy fried chicken and sambal.' },
      { id: 'M008', name: 'Nasi Goreng Kampung', category: 'Rice', price: 6.50, emoji: '🍛', desc: 'Local fried rice with anchovies, vegetables and spicy kampung taste.' },
      { id: 'M009', name: 'Nasi Goreng USA', category: 'Rice', price: 8.00, emoji: '🥘', desc: 'Fried rice with egg, meat gravy and vegetables.' },
      { id: 'M010', name: 'Set Nasi Kandar Ayam', category: 'Set Meal', price: 8.90, emoji: '🍛', desc: 'Rice with fried chicken, curry mix and vegetables.' },
      { id: 'M011', name: 'Set Nasi Kandar Sotong', category: 'Set Meal', price: 10.50, emoji: '🦑', desc: 'Mamak-style rice set with sotong curry and mixed gravy.' },

      { id: 'M012', name: 'Maggi Goreng Mamak', category: 'Noodles', price: 5.50, emoji: '🍜', desc: 'Fried Maggi with mamak spices, egg and vegetables.' },
      { id: 'M013', name: 'Mee Goreng Mamak', category: 'Noodles', price: 5.80, emoji: '🥡', desc: 'Mamak fried mee with sweet-spicy sauce and egg.' },
      { id: 'M014', name: 'Kuey Teow Goreng', category: 'Noodles', price: 6.00, emoji: '🍝', desc: 'Fried kuey teow with egg, vegetables and mamak sauce.' },
      { id: 'M015', name: 'Bihun Goreng', category: 'Noodles', price: 5.50, emoji: '🥢', desc: 'Light fried bihun with vegetables and egg.' },

      { id: 'M016', name: 'Tomyam Campur', category: 'Soup', price: 8.50, emoji: '🍲', desc: 'Spicy tomyam soup with mixed chicken, seafood and vegetables.' },
      { id: 'M017', name: 'Sup Ayam', category: 'Soup', price: 6.50, emoji: '🥣', desc: 'Warm chicken soup with herbs, suitable for dinner.' },

      { id: 'M018', name: 'Chicken Chop', category: 'Western', price: 9.90, emoji: '🍖', desc: 'Bistro-style chicken chop with fries and black pepper sauce.' },
      { id: 'M019', name: 'Fish & Chips', category: 'Western', price: 9.50, emoji: '🐟', desc: 'Crispy fish fillet with fries and tartar-style sauce.' },
      { id: 'M020', name: 'Crispy Chicken Burger', category: 'Western', price: 6.90, emoji: '🍔', desc: 'Simple crispy chicken burger with sauce and vegetables.' },

      { id: 'M021', name: 'French Fries', category: 'Snacks', price: 3.50, emoji: '🍟', desc: 'Hot fries suitable for sharing.' },
      { id: 'M022', name: 'Chicken Nuggets', category: 'Snacks', price: 4.50, emoji: '🍗', desc: 'Crispy nuggets served with sauce.' },
      { id: 'M023', name: 'Pisang Goreng', category: 'Snacks', price: 2.50, emoji: '🍌', desc: 'Light snack plate suitable for tea time.' },
      { id: 'M024', name: 'Roti John Mini', category: 'Snacks', price: 5.90, emoji: '🥖', desc: 'Mini roti john with egg, minced filling and sauce.' },

      { id: 'M025', name: 'ABC Special', category: 'Dessert', price: 4.50, emoji: '🍧', desc: 'Shaved ice dessert with syrup, milk and toppings.' },
      { id: 'M026', name: 'Cendol', category: 'Dessert', price: 3.80, emoji: '🥥', desc: 'Classic cendol with coconut milk and gula melaka.' },

      { id: 'M027', name: 'Teh Ais', category: 'Drinks', price: 2.30, emoji: '🧋', desc: 'Classic iced milk tea, mamak style.' },
      { id: 'M028', name: 'Milo Ais', category: 'Drinks', price: 3.20, emoji: '🥤', desc: 'Cold Milo drink, rich and sweet.' },
      { id: 'M029', name: 'Nescafe Ais', category: 'Drinks', price: 3.00, emoji: '☕', desc: 'Iced Nescafe drink with milk.' },
      { id: 'M030', name: 'Sirap Limau', category: 'Drinks', price: 2.00, emoji: '🍹', desc: 'Refreshing rose syrup with lime.' },
      { id: 'M031', name: 'Limau Ais', category: 'Drinks', price: 1.80, emoji: '🍋', desc: 'Cold lime drink, simple and refreshing.' }
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.slots)) {
    setData(STORAGE_KEYS.slots, [
      { id: 'S001', time: '07:00', type: 'Breakfast', capacity: 5 },
      { id: 'S002', time: '07:30', type: 'Breakfast', capacity: 5 },
      { id: 'S003', time: '08:00', type: 'Breakfast', capacity: 5 },
      { id: 'S004', time: '08:30', type: 'Breakfast', capacity: 5 },
      { id: 'S005', time: '09:00', type: 'Breakfast', capacity: 5 },
      { id: 'S006', time: '09:30', type: 'Breakfast', capacity: 5 },
      { id: 'S007', time: '10:00', type: 'Breakfast', capacity: 5 },
      { id: 'S008', time: '10:30', type: 'Breakfast', capacity: 5 },
      { id: 'S009', time: '11:00', type: 'Lunch', capacity: 5 },
      { id: 'S010', time: '11:30', type: 'Lunch', capacity: 5 },
      { id: 'S011', time: '12:00', type: 'Lunch', capacity: 6 },
      { id: 'S012', time: '12:30', type: 'Lunch', capacity: 6 },
      { id: 'S013', time: '13:00', type: 'Lunch', capacity: 6 },
      { id: 'S014', time: '13:30', type: 'Lunch', capacity: 6 },
      { id: 'S015', time: '14:00', type: 'Lunch', capacity: 5 },
      { id: 'S016', time: '14:30', type: 'Lunch', capacity: 5 },
      { id: 'S017', time: '15:00', type: 'Tea Time', capacity: 5 },
      { id: 'S018', time: '15:30', type: 'Tea Time', capacity: 5 },
      { id: 'S019', time: '16:00', type: 'Tea Time', capacity: 5 },
      { id: 'S020', time: '16:30', type: 'Tea Time', capacity: 5 },
      { id: 'S021', time: '17:00', type: 'Tea Time', capacity: 5 },
      { id: 'S022', time: '17:30', type: 'Tea Time', capacity: 5 },
      { id: 'S023', time: '18:00', type: 'Dinner', capacity: 6 },
      { id: 'S024', time: '18:30', type: 'Dinner', capacity: 6 },
      { id: 'S025', time: '19:00', type: 'Dinner', capacity: 6 },
      { id: 'S026', time: '19:30', type: 'Dinner', capacity: 6 },
      { id: 'S027', time: '20:00', type: 'Dinner', capacity: 5 }
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.bookings)) {
    setData(STORAGE_KEYS.bookings, []);
  }

  if (!localStorage.getItem(STORAGE_KEYS.orders)) {
    setData(STORAGE_KEYS.orders, []);
  }

  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    setData(STORAGE_KEYS.users, []);
  }
}

function getCurrentSession() {
  const current = getDataFromSession(STORAGE_KEYS.authSession);
  if (current && current.role) return current;

  const oldAdminSession = getDataFromSession(STORAGE_KEYS.session);
  if (oldAdminSession && oldAdminSession.user === 'admin') {
    return { role: 'admin', id: 'admin', name: 'Admin', email: 'admin@hajiramlah.local' };
  }

  return null;
}

function setCurrentSession(session) {
  sessionStorage.setItem(STORAGE_KEYS.authSession, JSON.stringify(session));
  if (session.role === 'admin') {
    sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ user: 'admin', time: Date.now() }));
  }
}

function clearCurrentSession() {
  sessionStorage.removeItem(STORAGE_KEYS.authSession);
  sessionStorage.removeItem(STORAGE_KEYS.session);
}

function isAdminSession() {
  return getCurrentSession()?.role === 'admin';
}


function setupBrandHomeLink() {
  const session = getCurrentSession();
  const target = session ? 'home.html' : 'index.html';

  document.querySelectorAll('.brand, .logo, .navbar-brand, a[href="home.html"], a[href="index.html"]').forEach(link => {
    const label = (link.textContent || '').trim().toLowerCase();
    const isBrand = label === 'haji ramlah' || link.classList.contains('brand') || link.classList.contains('logo') || link.classList.contains('navbar-brand');

    if (isBrand) {
      link.setAttribute('href', target);
      link.setAttribute('title', session ? 'Go to main website' : 'Go to welcome page');
    }
  });
}

function setupScrollProgressBar() {
  const header = document.querySelector('header, .site-header, .navbar');
  if (!header || document.querySelector('.scroll-progress')) return;

  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.innerHTML = '<span></span>';
  header.appendChild(bar);

  const fill = bar.querySelector('span');

  const updateProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? Math.min((scrollTop / scrollHeight) * 100, 100) : 0;
    fill.style.width = `${progress}%`;
  };

  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
}



function getOrCreateGuestId() {
  let guestId = localStorage.getItem(STORAGE_KEYS.guestId);
  if (!guestId) {
    guestId = `GST-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(STORAGE_KEYS.guestId, guestId);
  }
  return guestId;
}

function getBookingViewerScope() {
  const session = getCurrentSession();

  if (session?.role === 'admin') {
    return { role: 'admin' };
  }

  if (session?.role === 'user') {
    return {
      role: 'user',
      userId: session.id || '',
      email: String(session.email || '').toLowerCase().trim(),
      phone: String(session.phone || '').replace(/[-\s]/g, '')
    };
  }

  return {
    role: 'guest',
    guestId: getOrCreateGuestId()
  };
}

function bookingBelongsToCurrentViewer(booking) {
  const scope = getBookingViewerScope();

  // Admin can see all bookings. Normal users/guests cannot.
  if (scope.role === 'admin') return true;

  if (scope.role === 'user') {
    if (booking.userId) return booking.userId === scope.userId;

    // Legacy fallback for older bookings created before user ownership was added.
    const bookingEmail = String(booking.email || '').toLowerCase().trim();
    const bookingPhone = String(booking.phone || '').replace(/[-\s]/g, '');
    return Boolean((scope.email && bookingEmail === scope.email) || (scope.phone && bookingPhone === scope.phone));
  }

  // Guest users can only see bookings created by this browser guest session.
  return Boolean(booking.guestId && booking.guestId === scope.guestId);
}

function myBookingsEmptyMessage() {
  const scope = getBookingViewerScope();

  if (scope.role === 'guest') {
    return 'No bookings found for this guest session. Create a new booking as guest first, or login to view your account bookings.';
  }

  if (scope.role === 'user') {
    return 'No bookings found for this account. Create a booking while logged in to manage it here.';
  }

  return 'No bookings found.';
}


function activeClass(targetPage, fallbackHref = '') {
  const currentFile = location.pathname.split('/').pop() || 'index.html';
  if (page === targetPage || currentFile === fallbackHref) return ' class="active"';
  return '';
}

function buildNavLinks(isMobile = false) {
  const session = getCurrentSession();
  const links = [
    `<a href="home.html"${activeClass('home', 'home.html')}>Home</a>`,
    `<a href="menu.html"${activeClass('menu', 'menu.html')}>Menu Preview</a>`,
    `<a href="order.html"${activeClass('order', 'order.html')}>Online Order</a>`,
    `<a href="booking.html"${activeClass('booking', 'booking.html')}>Booking</a>`,
    `<a href="my-bookings.html"${activeClass('myBookings', 'my-bookings.html')}>My Bookings</a>`,
    `<a href="faq.html"${activeClass('faq', 'faq.html')}>FAQ</a>`
  ];

  if (session?.role === 'admin') {
    links.push(`<a href="admin.html"${activeClass('admin', 'admin.html')}>Admin</a>`);
  }

  if (session) {
    const displayName = session.role === 'admin' ? 'Admin' : (session.name || 'User');
    links.push(`<span class="nav-user">${displayName}</span>`);
    links.push(`<button class="nav-logout" type="button" data-logout>Logout</button>`);
  } else {
    links.push(`<a href="login.html"${activeClass('login', 'login.html')}>Login</a>`);
    links.push(`<a href="register.html"${activeClass('register', 'register.html')}>Register</a>`);
  }

  return links.join('');
}

function renderRoleBasedNavigation() {
  const desktopNav = document.querySelector('.nav-links');
  const mobileNav = document.querySelector('.mobile-nav');
  if (desktopNav) desktopNav.innerHTML = buildNavLinks(false);
  if (mobileNav) mobileNav.innerHTML = buildNavLinks(true);

  document.querySelectorAll('[data-logout]').forEach((button) => {
    button.addEventListener('click', () => {
      clearCurrentSession();
      location.href = 'login.html';
    });
  });
}

function initNavigation() {
  renderRoleBasedNavigation();

  const burger = document.querySelector('.burger');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!burger || !mobileNav) return;
  burger.addEventListener('click', () => {
    mobileNav.classList.toggle('open');
    document.body.classList.toggle('nav-open');
  });
}

function todayISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

let firebaseModulePromise = null;
async function getFirebaseModule() {
  if (!firebaseModulePromise) firebaseModulePromise = import('./firebase.js');
  try {
    return await firebaseModulePromise;
  } catch (error) {
    console.warn('Firebase is not available. The system will continue using localStorage.', error);
    firebaseModulePromise = null;
    return null;
  }
}

function toFirebaseBooking(booking) {
  return {
    bookingId: booking.id,
    customerName: booking.customerName,
    phone: booking.phone,
    email: booking.email,
    bookingDate: booking.date,
    bookingTime: booking.time,
    slotId: booking.slotId,
    slotType: booking.slotType,
    guestCount: booking.guests,
    tableType: booking.tableType,
    seatingPreference: booking.tableType,
    studentDiscountApplied: Boolean(booking.studentDiscountApplied),
    studentId: booking.studentId || '',
    depositAmount: Number(booking.deposit || 0),
    tableFee: Number(booking.tableFee || 0),
    discountAmount: Number(booking.discount || 0),
    serviceFee: Number(booking.serviceFee || 0),
    totalAmount: Number(booking.total || 0),
    specialRequest: booking.specialRequest || '',
    bookingStatus: booking.status,
    paymentStatus: booking.paymentStatus || 'Unpaid',
    paymentMethod: booking.paymentMethod || '',
    paidAt: booking.paidAt || '',
    userId: booking.userId || '',
    userRole: booking.userRole || 'guest',
    guestId: booking.guestId || '',
    localBookingId: booking.id,
    createdAtText: booking.createdAt,
    updatedAtText: booking.updatedAt
  };
}


async function syncMenuItemToFirebase(menuItem) {
  const fb = await getFirebaseModule();
  if (!fb) return null;

  try {
    const docRef = await fb.addDoc(fb.collection(fb.db, 'menuItems'), {
      itemId: menuItem.id,
      name: menuItem.name,
      category: menuItem.category,
      price: Number(menuItem.price || 0),
      emoji: menuItem.emoji || '🍽️',
      description: menuItem.desc || '',
      available: menuItem.available !== false,
      createdAtText: new Date().toISOString(),
      createdAt: fb.serverTimestamp()
    });

    return docRef.id;
  } catch (error) {
    console.warn('Menu item saved locally, but Firebase insert failed:', error);
    return null;
  }
}

async function syncBookingToFirebase(booking) {
  const fb = await getFirebaseModule();
  if (!fb) return null;
  try {
    const docRef = await fb.addDoc(fb.collection(fb.db, 'bookings'), {
      ...toFirebaseBooking(booking),
      createdAt: fb.serverTimestamp(),
      updatedAt: fb.serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.warn('Booking saved locally, but Firebase insert failed:', error);
    return null;
  }
}

async function updateBookingInFirebase(booking) {
  const fb = await getFirebaseModule();
  if (!fb || !booking.firebaseDocId) return false;
  try {
    await fb.updateDoc(fb.doc(fb.db, 'bookings', booking.firebaseDocId), {
      ...toFirebaseBooking(booking),
      updatedAt: fb.serverTimestamp()
    });
    return true;
  } catch (error) {
    console.warn('Firebase update failed:', error);
    return false;
  }
}

async function findFirebaseDocIdByBookingId(bookingId) {
  const fb = await getFirebaseModule();
  if (!fb) return null;
  try {
    const snapshot = await fb.getDocs(fb.collection(fb.db, 'bookings'));
    let foundId = null;
    snapshot.forEach((document) => {
      const data = document.data();
      if (data.bookingId === bookingId || data.localBookingId === bookingId || data.id === bookingId) foundId = document.id;
    });
    return foundId;
  } catch (error) {
    console.warn('Firebase lookup failed:', error);
    return null;
  }
}


function normalizeBookingStatus(value) {
  return value || 'Pending';
}

function mapFirebaseBooking(document) {
  const data = document.data ? document.data() : {};
  const bookingId = data.bookingId || data.localBookingId || data.id || document.id;

  return {
    id: bookingId,
    customerName: data.customerName || '',
    phone: data.phone || '',
    email: data.email || '',
    date: data.bookingDate || data.date || '',
    time: data.bookingTime || data.time || '',
    slotId: data.slotId || '',
    slotType: data.slotType || '',
    guests: Number(data.guestCount ?? data.guests ?? 1),
    tableType: data.seatingPreference || data.tableType || 'Any Available Seat',
    studentDiscountApplied: Boolean(data.studentDiscountApplied),
    studentId: data.studentId || '',
    deposit: Number(data.depositAmount ?? data.deposit ?? 0),
    tableFee: Number(data.tableFee ?? 0),
    subtotal: Number(data.subtotalAmount ?? data.subtotal ?? 0),
    discount: Number(data.discountAmount ?? data.discount ?? 0),
    serviceFee: Number(data.serviceFee ?? 0),
    total: Number(data.totalAmount ?? data.total ?? 0),
    specialRequest: data.specialRequest || '',
    status: normalizeBookingStatus(data.bookingStatus || data.status),
    paymentStatus: data.paymentStatus || 'Unpaid',
    paymentMethod: data.paymentMethod || '',
    paidAt: data.paidAt || '',
    userId: data.userId || '',
    userRole: data.userRole || 'guest',
    guestId: data.guestId || '',
    createdAt: data.createdAtText || data.createdAt?.toDate?.().toISOString?.() || new Date().toISOString(),
    updatedAt: data.updatedAtText || data.updatedAt?.toDate?.().toISOString?.() || new Date().toISOString(),
    firebaseDocId: document.id
  };
}

async function syncBookingsFromFirebase() {
  const fb = await getFirebaseModule();
  if (!fb) return false;

  try {
    const snapshot = await fb.getDocs(fb.collection(fb.db, 'bookings'));
    const localBookings = getData(STORAGE_KEYS.bookings);
    const merged = new Map(localBookings.map(booking => [booking.id, booking]));

    snapshot.forEach((document) => {
      const firebaseBooking = mapFirebaseBooking(document);
      if (!firebaseBooking.id) return;

      const existing = merged.get(firebaseBooking.id) || {};
      merged.set(firebaseBooking.id, {
        ...existing,
        ...firebaseBooking,
        firebaseDocId: firebaseBooking.firebaseDocId || existing.firebaseDocId || null
      });
    });

    setData(STORAGE_KEYS.bookings, Array.from(merged.values()));
    return true;
  } catch (error) {
    console.warn('Firebase booking availability sync failed. The system will use local bookings only.', error);
    return false;
  }
}

async function deleteBookingFromFirebase(booking) {
  const fb = await getFirebaseModule();
  if (!fb) return false;
  try {
    const firebaseDocId = booking.firebaseDocId || await findFirebaseDocIdByBookingId(booking.id);
    if (!firebaseDocId) return false;
    await fb.deleteDoc(fb.doc(fb.db, 'bookings', firebaseDocId));
    return true;
  } catch (error) {
    console.warn('Firebase delete failed:', error);
    return false;
  }
}

function toFirebaseOrder(order) {
  return {
    orderId: order.id,
    customerName: order.customerName,
    phone: order.phone,
    email: order.email,
    orderMethod: order.orderMethod,
    items: order.items,
    itemCount: order.items.reduce((sum, item) => sum + Number(item.qty || 0), 0),
    subtotalAmount: Number(order.subtotal || 0),
    studentDiscountApplied: Boolean(order.studentDiscountApplied),
    studentId: order.studentId || '',
    discountAmount: Number(order.discount || 0),
    serviceFee: Number(order.serviceFee || 0),
    deliveryFee: Number(order.deliveryFee || 0),
    totalAmount: Number(order.total || 0),
    orderNotes: order.notes || '',
    orderStatus: order.status,
    paymentStatus: order.paymentStatus || 'Unpaid',
    paymentMethod: order.paymentMethod || '',
    paidAt: order.paidAt || '',
    userId: order.userId || '',
    userRole: order.userRole || 'guest',
    guestId: order.guestId || '',
    localOrderId: order.id,
    createdAtText: order.createdAt,
    updatedAtText: order.updatedAt
  };
}

async function syncOrderToFirebase(order) {
  const fb = await getFirebaseModule();
  if (!fb) return null;
  try {
    const docRef = await fb.addDoc(fb.collection(fb.db, 'orders'), {
      ...toFirebaseOrder(order),
      createdAt: fb.serverTimestamp(),
      updatedAt: fb.serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.warn('Order saved locally, but Firebase insert failed:', error);
    return null;
  }
}


async function updateOrderInFirebase(order) {
  const fb = await getFirebaseModule();
  if (!fb) return false;

  try {
    const firebaseDocId = order.firebaseDocId || await findFirebaseOrderDocIdByOrderId(order.id);
    if (!firebaseDocId) return false;

    await fb.updateDoc(fb.doc(fb.db, 'orders', firebaseDocId), {
      ...toFirebaseOrder(order),
      updatedAt: fb.serverTimestamp()
    });

    return true;
  } catch (error) {
    console.warn('Firebase order update failed:', error);
    return false;
  }
}

async function findFirebaseOrderDocIdByOrderId(orderId) {
  const fb = await getFirebaseModule();
  if (!fb) return null;
  try {
    const snapshot = await fb.getDocs(fb.collection(fb.db, 'orders'));
    let foundId = null;
    snapshot.forEach((document) => {
      const data = document.data();
      if (data.orderId === orderId || data.localOrderId === orderId || data.id === orderId) foundId = document.id;
    });
    return foundId;
  } catch (error) {
    console.warn('Firebase order lookup failed:', error);
    return null;
  }
}

async function deleteOrderFromFirebase(order) {
  const fb = await getFirebaseModule();
  if (!fb) return false;
  try {
    const firebaseDocId = order.firebaseDocId || await findFirebaseOrderDocIdByOrderId(order.id);
    if (!firebaseDocId) return false;
    await fb.deleteDoc(fb.doc(fb.db, 'orders', firebaseDocId));
    return true;
  } catch (error) {
    console.warn('Firebase order delete failed:', error);
    return false;
  }
}

function toFirebaseUser(user) {
  return {
    userId: user.id,
    fullName: user.name,
    email: user.email,
    phone: user.phone,
    studentId: user.studentId || '',
    role: user.role || 'user',
    passwordHash: user.passwordHash,
    createdAtText: user.createdAt,
    updatedAtText: user.updatedAt
  };
}

async function syncUserToFirebase(user) {
  const fb = await getFirebaseModule();
  if (!fb) return null;
  try {
    const docRef = await fb.addDoc(fb.collection(fb.db, 'users'), {
      ...toFirebaseUser(user),
      createdAt: fb.serverTimestamp(),
      updatedAt: fb.serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.warn('User saved locally, but Firebase user insert failed:', error);
    return null;
  }
}

async function getFirebaseUsers() {
  const fb = await getFirebaseModule();
  if (!fb) return [];
  try {
    const snapshot = await fb.getDocs(fb.collection(fb.db, 'users'));
    const users = [];
    snapshot.forEach((document) => {
      const data = document.data();
      users.push({
        id: data.userId || data.localUserId || document.id,
        name: data.fullName || data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        studentId: data.studentId || '',
        role: data.role || 'user',
        passwordHash: data.passwordHash || '',
        createdAt: data.createdAtText || '',
        updatedAt: data.updatedAtText || '',
        firebaseDocId: document.id
      });
    });
    return users;
  } catch (error) {
    console.warn('Firebase users read failed:', error);
    return [];
  }
}

async function findUserAccount(identifier) {
  const lookup = String(identifier || '').toLowerCase().trim();
  if (!lookup) return null;

  const localUser = getData(STORAGE_KEYS.users).find((user) => {
    return String(user.email || '').toLowerCase() === lookup || String(user.phone || '').toLowerCase() === lookup;
  });
  if (localUser) return localUser;

  const firebaseUsers = await getFirebaseUsers();
  const firebaseUser = firebaseUsers.find((user) => {
    return String(user.email || '').toLowerCase() === lookup || String(user.phone || '').toLowerCase() === lookup;
  });

  if (firebaseUser) {
    const users = getData(STORAGE_KEYS.users);
    if (!users.some((user) => user.id === firebaseUser.id || user.email === firebaseUser.email)) {
      users.push(firebaseUser);
      setData(STORAGE_KEYS.users, users);
    }
    return firebaseUser;
  }

  return null;
}


function getRegisteredStudentId() {
  const session = getCurrentSession();
  if (session?.role === 'user' && String(session.studentId || '').trim()) {
    return String(session.studentId).trim();
  }
  return '';
}

function setupBookingStudentDiscountMode() {
  const registeredStudentId = getRegisteredStudentId();
  const studentCheckbox = document.getElementById('hasStudentId');
  const studentWrap = document.getElementById('studentIdWrap');
  const studentIdInput = document.getElementById('studentId');

  if (!studentCheckbox || !studentIdInput) return;

  let note = document.getElementById('registeredStudentDiscountNote');

  if (registeredStudentId) {
    studentCheckbox.checked = true;
    studentCheckbox.disabled = true;
    studentIdInput.value = registeredStudentId;
    studentIdInput.required = false;
    studentWrap?.classList.add('hidden');
    studentCheckbox.closest('label')?.classList.add('hidden');

    if (!note) {
      note = document.createElement('div');
      note.id = 'registeredStudentDiscountNote';
      note.className = 'student-auto-note full';
      studentWrap?.insertAdjacentElement('afterend', note);
    }

    note.innerHTML = `
      <strong>Student discount applied automatically.</strong>
      <span>Your registered Student ID (${registeredStudentId}) is linked to this account, so you do not need to enter it again.</span>
    `;
    note.classList.remove('hidden');
  } else {
    studentCheckbox.disabled = false;
    studentCheckbox.closest('label')?.classList.remove('hidden');

    if (!studentCheckbox.checked) {
      studentWrap?.classList.add('hidden');
      studentIdInput.required = false;
    }

    if (note) note.classList.add('hidden');
  }
}

function prefillCustomerDetails() {
  const session = getCurrentSession();
  if (!session || session.role !== 'user') return;

  const fill = (id, value) => {
    const element = document.getElementById(id);
    if (element && !element.value && value) element.value = value;
  };

  fill('customerName', session.name);
  fill('customerPhone', session.phone);
  fill('customerEmail', session.email);
  fill('orderCustomerName', session.name);
  fill('orderCustomerPhone', session.phone);
  fill('orderCustomerEmail', session.email);

  if (session.studentId) {
    const bookingStudentCheck = document.getElementById('hasStudentId');
    const bookingStudentInput = document.getElementById('studentId');
    if (bookingStudentCheck && bookingStudentInput) {
      bookingStudentCheck.checked = true;
      bookingStudentInput.value = session.studentId;
      setupBookingStudentDiscountMode();
    }

    const orderStudentCheck = document.getElementById('orderHasStudentId');
    const orderStudentWrap = document.getElementById('orderStudentIdWrap');
    const orderStudentInput = document.getElementById('orderStudentId');
    if (orderStudentCheck && orderStudentInput) {
      orderStudentCheck.checked = true;
      orderStudentWrap?.classList.remove('hidden');
      orderStudentInput.value = session.studentId;
    }
  }
}


function initMenuPage() {
  const list = document.getElementById('menuList');
  const search = document.getElementById('menuSearch');
  const category = document.getElementById('menuCategory');
  const adminPanel = document.getElementById('adminMenuManager');
  const addMenuForm = document.getElementById('addMenuForm');
  const addMenuMsg = document.getElementById('addMenuMsg');
  if (!list) return;

  const categoryEmoji = {
    Roti: '🫓',
    Rice: '🍛',
    Noodles: '🍜',
    'Set Meal': '🍱',
    Soup: '🍲',
    Western: '🍔',
    Snacks: '🍟',
    Dessert: '🍧',
    Drinks: '🧋',
    Other: '🍽️'
  };

  if (isAdminSession()) {
    adminPanel?.classList.remove('hidden');
  }

  function render() {
    const term = (search?.value || '').toLowerCase();
    const cat = category?.value || 'all';
    const items = getData(STORAGE_KEYS.menu).filter(item => {
      const matchesTerm = `${item.name} ${item.category} ${item.desc}`.toLowerCase().includes(term);
      const matchesCat = cat === 'all' || item.category === cat;
      return matchesTerm && matchesCat;
    });

    if (!items.length) {
      list.innerHTML = `<div class="empty-state">No menu items found. Try another search keyword.</div>`;
      return;
    }

    list.innerHTML = items.map(item => `
      <article class="menu-card ${item.available === false ? 'is-unavailable' : ''}">
        <div class="menu-emoji">${item.emoji || categoryEmoji[item.category] || '🍽️'}</div>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <div class="menu-meta">
          <span class="category-chip">${item.category}</span>
          <span class="menu-price">${money(item.price)}</span>
        </div>
        ${item.available === false ? '<span class="availability-chip">Preview only</span>' : ''}
      </article>
    `).join('');
  }

  addMenuForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!isAdminSession()) {
      return alert('Only admin can add menu items.');
    }

    const name = document.getElementById('newMenuName')?.value.trim();
    const categoryValue = document.getElementById('newMenuCategory')?.value;
    const price = Number(document.getElementById('newMenuPrice')?.value || 0);
    const emoji = document.getElementById('newMenuEmoji')?.value.trim() || categoryEmoji[categoryValue] || '🍽️';
    const desc = document.getElementById('newMenuDesc')?.value.trim();
    const available = Boolean(document.getElementById('newMenuAvailable')?.checked);

    if (!name || !categoryValue || !price || !desc) {
      return alert('Please complete food name, category, price and description.');
    }

    if (price <= 0) {
      return alert('Please enter a valid menu price.');
    }

    const items = getData(STORAGE_KEYS.menu);
    const newItem = {
      id: `M${String(items.length + 1).padStart(3, '0')}-${Date.now().toString(36).toUpperCase()}`,
      name,
      category: categoryValue,
      price,
      emoji,
      desc,
      available
    };

    const firebaseDocId = await syncMenuItemToFirebase(newItem);
    const savedItem = { ...newItem, firebaseDocId };

    setData(STORAGE_KEYS.menu, [savedItem, ...items]);
    addMenuForm.reset();
    document.getElementById('newMenuAvailable').checked = true;

    if (addMenuMsg) {
      addMenuMsg.textContent = firebaseDocId
        ? 'Menu item added and synced to Firebase.'
        : 'Menu item added locally. Firebase sync was not available.';
      addMenuMsg.className = firebaseDocId ? 'form-message success full' : 'form-message warning full';
    }

    render();
  });

  search?.addEventListener('input', render);
  category?.addEventListener('change', render);
  render();
}




function isPaidPayment(value) {
  const status = String(value || '').trim().toLowerCase();

  // Important: "Unpaid" contains the word "paid", so do NOT use includes('paid').
  return status === 'paid' || status === 'paid (demo)' || status === 'completed payment';
}

function paymentUrl(type, id) {
  return `payment-demo.html?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`;
}

function getPaymentTarget(type, id) {
  if (type === 'booking') {
    return getData(STORAGE_KEYS.bookings).find(item => item.id === id);
  }

  if (type === 'order') {
    return getData(STORAGE_KEYS.orders).find(item => item.id === id);
  }

  return null;
}

function paymentTargetTitle(type) {
  return type === 'booking' ? 'Table Booking Deposit' : 'Online Food Order';
}

function paymentBackLink(type) {
  return type === 'booking' ? 'my-bookings.html' : 'order.html';
}

async function markDemoPaymentPaid(type, id, method) {
  const paidAt = new Date().toISOString();

  if (type === 'booking') {
    const bookings = getData(STORAGE_KEYS.bookings);
    const index = bookings.findIndex(item => item.id === id);
    if (index < 0) return null;

    bookings[index] = {
      ...bookings[index],
      paymentStatus: 'Paid (Demo)',
      paymentMethod: method,
      paidAt,
      updatedAt: paidAt
    };

    setData(STORAGE_KEYS.bookings, bookings);
    await updateBookingInFirebase(bookings[index]);
    return bookings[index];
  }

  if (type === 'order') {
    const orders = getData(STORAGE_KEYS.orders);
    const index = orders.findIndex(item => item.id === id);
    if (index < 0) return null;

    orders[index] = {
      ...orders[index],
      paymentStatus: 'Paid (Demo)',
      paymentMethod: method,
      paidAt,
      status: orders[index].status === 'Pending Payment' ? 'Pending' : (orders[index].status || 'Pending'),
      updatedAt: paidAt
    };

    setData(STORAGE_KEYS.orders, orders);
    await updateOrderInFirebase(orders[index]);
    return orders[index];
  }

  return null;
}

function initPaymentDemoPage() {
  const panel = document.getElementById('paymentDemoPanel');
  if (!panel) return;

  const params = new URLSearchParams(window.location.search);
  const type = params.get('type');
  const id = params.get('id');
  const record = getPaymentTarget(type, id);

  if (!record) {
    panel.innerHTML = `
      <div class="glass-panel payment-error-card">
        <p class="eyebrow">Payment record not found</p>
        <h2>We could not find this payment record.</h2>
        <p class="muted">Please return to the booking/order page and try again.</p>
        <div class="confirm-actions">
          <a class="btn btn-primary" href="home.html">Back to Home</a>
          <a class="btn btn-outline" href="my-bookings.html">My Bookings</a>
        </div>
      </div>`;
    return;
  }

  const alreadyPaid = isPaidPayment(record.paymentStatus);
  const itemCount = type === 'order'
    ? record.items?.reduce((sum, item) => sum + Number(item.qty || 0), 0) || 0
    : Number(record.guests || 0);

  panel.innerHTML = `
    <section class="glass-panel payment-summary-card">
      <p class="eyebrow">${paymentTargetTitle(type)}</p>
      <h2>${alreadyPaid ? 'Payment already completed' : 'Choose your payment method'}</h2>

      <div class="booking-details-grid compact-details">
        <div class="detail-pill"><span>Reference ID</span><strong>${record.id}</strong></div>
        <div class="detail-pill"><span>Customer</span><strong>${record.customerName}</strong></div>
        <div class="detail-pill"><span>${type === 'order' ? 'Items' : 'Guests'}</span><strong>${itemCount}</strong></div>
        <div class="detail-pill"><span>Current status</span><strong>${record.paymentStatus || 'Unpaid'}</strong></div>
        <div class="detail-pill"><span>Total amount</span><strong>${money(record.total || 0)}</strong></div>
      </div>

      ${alreadyPaid ? `
        <div class="payment-success-box">
          <strong>Payment completed.</strong>
          <span>Method: ${record.paymentMethod || 'Demo Payment'}${record.paidAt ? ` · ${new Date(record.paidAt).toLocaleString()}` : ''}</span>
        </div>
        <div class="confirm-actions">
          <button class="btn btn-outline" type="button" onclick="window.print()">Print / Save Receipt</button>
          <a class="btn btn-primary" href="${paymentBackLink(type)}">Continue</a>
        </div>
      ` : `
        <form id="demoPaymentForm" class="demo-payment-form">
          <p class="muted full">Select a method below to simulate the payment process.</p>
          <label class="full">
            Payment method
            <select id="demoPaymentMethod" class="input" required>
              <option value="FPX Online Banking">FPX Online Banking</option>
              <option value="Touch 'n Go eWallet">Touch 'n Go eWallet</option>
              <option value="Debit / Credit Card">Debit / Credit Card</option>
              <option value="Cash at Counter">Cash at Counter</option>
            </select>
          </label>

          <label>
            Payer name
            <input class="input" type="text" value="${record.customerName}" required />
          </label>

          <label>
            Phone number
            <input class="input" type="text" value="${record.phone || ''}" required />
          </label>

          <div class="payment-demo-warning full">
            This is a mock payment gateway for system demonstration. It will update the database payment status to <strong>Paid (Demo)</strong>.
          </div>

          <div class="confirm-actions full">
            <a class="btn btn-outline" href="${paymentBackLink(type)}">Cancel</a>
            <button class="btn btn-primary" type="submit">Pay ${money(record.total || 0)}</button>
          </div>
        </form>
      `}
    </section>
  `;

  document.getElementById('demoPaymentForm')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = event.target.querySelector('button[type="submit"]');
    const method = document.getElementById('demoPaymentMethod')?.value || 'Demo Payment';

    button.disabled = true;
    button.textContent = 'Processing...';

    const updated = await markDemoPaymentPaid(type, id, method);

    if (!updated) {
      button.disabled = false;
      button.textContent = `Pay ${money(record.total || 0)}`;
      return alert('Payment failed because the record could not be updated.');
    }

    panel.innerHTML = `
      <section class="glass-panel payment-summary-card payment-success-card">
        <p class="eyebrow">Payment successful</p>
        <h2>Payment completed successfully!</h2>
        <p class="muted">The system has updated the ${type === 'booking' ? 'booking' : 'order'} payment status to <strong>Paid (Demo)</strong>.</p>

        <div class="booking-details-grid compact-details">
          <div class="detail-pill"><span>Reference ID</span><strong>${updated.id}</strong></div>
          <div class="detail-pill"><span>Payment method</span><strong>${updated.paymentMethod}</strong></div>
          <div class="detail-pill"><span>Payment status</span><strong>${updated.paymentStatus}</strong></div>
          <div class="detail-pill"><span>Total paid</span><strong>${money(updated.total || 0)}</strong></div>
        </div>

        <div class="confirm-actions">
          <button class="btn btn-outline" type="button" onclick="window.print()">Print / Save Receipt</button>
          <a class="btn btn-primary" href="${paymentBackLink(type)}">Continue</a>
          <a class="btn btn-ghost" href="home.html">Back Home</a>
        </div>
      </section>
    `;
  });
}


let orderCart = {};

function getMenuItemsForOrder() {
  const term = (document.getElementById('orderSearch')?.value || '').toLowerCase();
  const cat = document.getElementById('orderCategory')?.value || 'all';
  return getData(STORAGE_KEYS.menu).filter(item => {
    if (item.available === false) return false;
    const matchesTerm = `${item.name} ${item.category} ${item.desc}`.toLowerCase().includes(term);
    const matchesCat = cat === 'all' || item.category === cat;
    return matchesTerm && matchesCat;
  });
}

function getCartItems() {
  const menuItems = getData(STORAGE_KEYS.menu);
  return Object.entries(orderCart)
    .map(([id, qty]) => {
      const item = menuItems.find(menu => menu.id === id);
      if (!item) return null;
      return { ...item, qty: Number(qty || 0), lineTotal: Number(qty || 0) * Number(item.price || 0) };
    })
    .filter(item => item && item.qty > 0);
}

function calculateOrder() {
  const cartItems = getCartItems();
  const orderMethod = document.getElementById('orderMethod')?.value || 'Pickup';
  const hasStudentId = Boolean(document.getElementById('orderHasStudentId')?.checked);
  const studentId = document.getElementById('orderStudentId')?.value.trim() || '';
  const subtotal = cartItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const discount = hasStudentId && studentId ? subtotal * 0.10 : 0;
  const taxableSubtotal = Math.max(subtotal - discount, 0);
  const serviceFee = taxableSubtotal * 0.03;
  const deliveryFee = orderMethod === 'Delivery' && subtotal > 0 ? 2 : 0;
  const total = taxableSubtotal + serviceFee + deliveryFee;
  return { cartItems, orderMethod, hasStudentId, studentId, subtotal, discount, serviceFee, deliveryFee, total };
}

function updateOrderQty(itemId, change) {
  const current = Number(orderCart[itemId] || 0);
  const next = Math.max(0, current + change);
  if (next === 0) delete orderCart[itemId];
  else orderCart[itemId] = next;
  renderOrderMenu();
  renderOrderCart();
}

function renderOrderMenu() {
  const list = document.getElementById('orderMenuList');
  if (!list) return;
  const items = getMenuItemsForOrder();

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No food items found. Try another search keyword or category.</div>`;
    return;
  }

  list.innerHTML = items.map(item => {
    const qty = Number(orderCart[item.id] || 0);
    return `
      <article class="order-item-card">
        <div class="menu-emoji">${item.emoji}</div>
        <div>
          <h3>${item.name}</h3>
          <p>${item.desc}</p>
          <div class="menu-meta">
            <span class="category-chip">${item.category}</span>
            <span class="menu-price">${money(item.price)}</span>
          </div>
        </div>
        <div class="qty-control">
          <button class="qty-btn" type="button" data-order-minus="${item.id}">−</button>
          <strong>${qty}</strong>
          <button class="qty-btn" type="button" data-order-plus="${item.id}">+</button>
        </div>
      </article>
    `;
  }).join('');

  list.querySelectorAll('[data-order-plus]').forEach(btn => btn.addEventListener('click', () => updateOrderQty(btn.dataset.orderPlus, 1)));
  list.querySelectorAll('[data-order-minus]').forEach(btn => btn.addEventListener('click', () => updateOrderQty(btn.dataset.orderMinus, -1)));
}

function renderOrderCart() {
  const cartList = document.getElementById('orderCartList');
  if (!cartList) return;
  const c = calculateOrder();

  if (!c.cartItems.length) {
    cartList.innerHTML = `<div class="empty-state small-empty">Your cart is empty. Add food from the menu list.</div>`;
  } else {
    cartList.innerHTML = c.cartItems.map(item => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <span>${item.qty} × ${money(item.price)}</span>
        </div>
        <div>
          <strong>${money(item.lineTotal)}</strong>
          <button class="cart-remove" type="button" data-cart-remove="${item.id}">Remove</button>
        </div>
      </div>
    `).join('');
  }

  cartList.querySelectorAll('[data-cart-remove]').forEach(btn => btn.addEventListener('click', () => {
    delete orderCart[btn.dataset.cartRemove];
    renderOrderMenu();
    renderOrderCart();
  }));

  const orderSubtotal = document.getElementById('orderSubtotal');
  const orderDiscount = document.getElementById('orderDiscount');
  const orderServiceFee = document.getElementById('orderServiceFee');
  const orderDeliveryFee = document.getElementById('orderDeliveryFee');
  const orderTotal = document.getElementById('orderTotal');

  if (orderSubtotal) orderSubtotal.textContent = money(c.subtotal);
  if (orderDiscount) orderDiscount.textContent = `−${money(c.discount)}`;
  if (orderServiceFee) orderServiceFee.textContent = money(c.serviceFee);
  if (orderDeliveryFee) orderDeliveryFee.textContent = money(c.deliveryFee);
  if (orderTotal) orderTotal.textContent = money(c.total);
}

function createOnlineOrder(event) {
  event.preventDefault();
  const c = calculateOrder();
  const name = document.getElementById('orderCustomerName')?.value.trim() || '';
  const phone = document.getElementById('orderCustomerPhone')?.value.trim() || '';
  const email = document.getElementById('orderCustomerEmail')?.value.trim() || '';
  const notes = document.getElementById('orderNotes')?.value.trim() || '';

  if (!c.cartItems.length) return alert('Please add at least one food item to your cart.');
  if (!name || !phone || !email) return alert('Please complete all required customer details.');
  if (c.hasStudentId && !c.studentId && !getRegisteredStudentId()) return alert('Please enter your Student ID to apply the student discount.');
  if (!/^01\d{8,9}$/.test(phone.replace(/[-\s]/g, ''))) return alert('Please enter a valid Malaysia mobile number. Example: 0123456789');
  if (!email.includes('@') || !email.includes('.')) return alert('Please enter a valid email address.');

  const id = `ORD-${Date.now().toString().slice(-6)}`;
  const currentUser = getCurrentSession();
  const order = {
    id,
    customerName: name,
    phone,
    email,
    orderMethod: c.orderMethod,
    items: c.cartItems.map(item => ({ id: item.id, name: item.name, category: item.category, price: item.price, qty: item.qty, lineTotal: item.lineTotal })),
    subtotal: c.subtotal,
    discount: c.discount,
    serviceFee: c.serviceFee,
    deliveryFee: c.deliveryFee,
    total: c.total,
    studentDiscountApplied: c.hasStudentId && Boolean(c.studentId),
    studentId: c.studentId,
    userId: currentUser?.id || '',
    userRole: currentUser?.role || 'guest',
    guestId: currentUser ? '' : getOrCreateGuestId(),
    notes,
    status: 'Pending Payment',
    paymentStatus: 'Unpaid',
    paymentMethod: '',
    paidAt: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    firebaseDocId: null
  };

  showOrderConfirmModal(order, event.target);
}

function showOrderConfirmModal(order, form) {
  document.getElementById('orderConfirmOverlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'orderConfirmOverlay';
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <section class="confirm-modal glass-panel" role="dialog" aria-modal="true" aria-labelledby="confirmOrderTitle">
      <button class="modal-close" type="button" aria-label="Close confirmation">×</button>
      <p class="eyebrow">Online payment demo</p>
      <h2 id="confirmOrderTitle">Confirm food order?</h2>
      <p class="muted">Review the order before inserting it into the system. You will continue to the demo payment page after this.</p>
      <div class="order-modal-items">
        ${order.items.map(item => `<div><span>${item.qty} × ${item.name}</span><strong>${money(item.lineTotal)}</strong></div>`).join('')}
      </div>
      <div class="booking-details-grid compact-details">
        <div class="detail-pill"><span>Name</span><strong>${order.customerName}</strong></div>
        <div class="detail-pill"><span>Method</span><strong>${order.orderMethod}</strong></div>
        <div class="detail-pill"><span>Student discount</span><strong>${order.studentDiscountApplied ? 'Applied' : 'Not applied'}</strong></div>
        <div class="detail-pill"><span>Total Payment</span><strong>${money(order.total)}</strong></div>
      </div>
      <div class="confirm-actions">
        <button id="cancelConfirmOrder" class="btn btn-outline" type="button">Cancel</button>
        <button id="finalConfirmOrder" class="btn btn-primary" type="button">Insert Order & Continue to Payment</button>
      </div>
    </section>`;
  document.body.appendChild(overlay);

  overlay.querySelector('.modal-close')?.addEventListener('click', () => overlay.remove());
  overlay.querySelector('#cancelConfirmOrder')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (event) => { if (event.target === overlay) overlay.remove(); });
  overlay.querySelector('#finalConfirmOrder')?.addEventListener('click', async () => finalizeOnlineOrder(order, form, overlay));
}

async function finalizeOnlineOrder(order, form, overlay) {
  const confirmButton = overlay.querySelector('#finalConfirmOrder');
  confirmButton.disabled = true;
  confirmButton.textContent = 'Saving order...';

  const orders = getData(STORAGE_KEYS.orders);
  const firebaseDocId = await syncOrderToFirebase(order);
  const savedOrder = { ...order, firebaseDocId };
  orders.push(savedOrder);
  setData(STORAGE_KEYS.orders, orders);

  overlay.remove();
  form.reset();
  orderCart = {};
  document.getElementById('orderStudentIdWrap')?.classList.add('hidden');
  renderOrderMenu();
  renderOrderCart();
  window.location.href = paymentUrl('order', savedOrder.id);
}

function emailOrderHref(order) {
  const subject = encodeURIComponent(`Haji Ramlah Online Order ${order.id}`);
  const itemLines = order.items.map(item => `${item.qty} x ${item.name} = ${money(item.lineTotal)}`).join('\n');
  const body = encodeURIComponent(`Hello ${order.customerName},\n\nYour online order has been recorded.\n\nOrder ID: ${order.id}\n${itemLines}\n\nTotal Paid: ${money(order.total)}\nPayment Status: ${order.paymentStatus}\nOrder Status: ${order.status}\n\nThank you,\nHaji Ramlah`);
  return `mailto:${order.email}?subject=${subject}&body=${body}`;
}

function renderOrderConfirmation(order) {
  const panel = document.getElementById('orderConfirmationPanel');
  if (!panel) return;
  panel.classList.remove('hidden');
  panel.innerHTML = `
    <h2>Order inserted successfully!</h2>
    <p class="muted">Order recorded. Complete the demo payment to update payment status.</p>
    <div class="booking-details-grid">
      <div class="detail-pill"><span>Order ID</span><strong>${order.id}</strong></div>
      <div class="detail-pill"><span>Customer</span><strong>${order.customerName}</strong></div>
      <div class="detail-pill"><span>Items</span><strong>${order.items.reduce((sum, item) => sum + item.qty, 0)}</strong></div>
      <div class="detail-pill"><span>Payment</span><strong>${order.paymentStatus}</strong></div>
      <div class="detail-pill"><span>Firebase</span><strong>${order.firebaseDocId ? 'Synced' : 'Local only'}</strong></div>
      <div class="detail-pill"><span>Total</span><strong>${money(order.total)}</strong></div>
    </div>
    <div class="confirm-actions">
      ${isPaidPayment(order.paymentStatus) ? `<button class="btn btn-outline" type="button" onclick="window.print()">Print / Save PDF</button>` : `<a class="btn btn-primary" href="${paymentUrl('order', order.id)}">Proceed to Demo Payment</a>`}
      <a class="btn btn-ghost" href="order.html">Create Another Order</a>
    </div>
  `;
  panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function initOrderPage() {
  const list = document.getElementById('orderMenuList');
  if (!list) return;

  document.getElementById('orderSearch')?.addEventListener('input', renderOrderMenu);
  document.getElementById('orderCategory')?.addEventListener('change', renderOrderMenu);
  document.getElementById('orderMethod')?.addEventListener('change', renderOrderCart);

  const studentCheckbox = document.getElementById('orderHasStudentId');
  const studentWrap = document.getElementById('orderStudentIdWrap');
  const studentIdInput = document.getElementById('orderStudentId');

  studentCheckbox?.addEventListener('change', () => {
    studentWrap?.classList.toggle('hidden', !studentCheckbox.checked);
    if (studentIdInput) studentIdInput.required = studentCheckbox.checked;
    if (!studentCheckbox.checked && studentIdInput) studentIdInput.value = '';
    renderOrderCart();
  });

  studentIdInput?.addEventListener('input', renderOrderCart);
  document.getElementById('onlineOrderForm')?.addEventListener('submit', createOnlineOrder);

  prefillCustomerDetails();
  renderOrderMenu();
  renderOrderCart();
}


function countBookingsForSlot(date, slotId) {
  return getData(STORAGE_KEYS.bookings).filter(booking => {
    const status = normalizeBookingStatus(booking.bookingStatus || booking.status);
    return booking.date === date && booking.slotId === slotId && status !== 'Cancelled';
  }).length;
}

function getAvailableSlots() {
  const date = document.getElementById('bookingDate')?.value || todayISO();
  const filter = document.getElementById('timeFilter')?.value || '07:00';

  return getData(STORAGE_KEYS.slots)
    .filter(slot => slot.time >= filter)
    .map(slot => {
      const booked = countBookingsForSlot(date, slot.id);
      const available = Math.max(Number(slot.capacity || 0) - booked, 0);
      return { ...slot, booked, available };
    })
    .sort((a, b) => a.time.localeCompare(b.time) || a.type.localeCompare(b.type));
}

function renderSlots() {
  const slotList = document.getElementById('slotList');
  const showMore = document.getElementById('showMoreSlots');
  if (!slotList) return;
  const slots = getAvailableSlots();
  const shown = slots.slice(0, visibleSlotCount);

  if (!shown.length) {
    slotList.innerHTML = `<div class="empty-state">No available slots after this time. Try an earlier time filter.</div>`;
    showMore?.classList.remove('visible');
    return;
  }

  slotList.innerHTML = shown.map(slot => `
    <button class="slot-card ${slot.available <= 0 ? 'disabled' : ''} ${selectedSlot?.id === slot.id ? 'selected' : ''}" type="button" data-slot-id="${slot.id}" ${slot.available <= 0 ? 'disabled' : ''}>
      <span class="slot-time">${slot.time}</span>
      <span class="slot-type">${slot.type}</span>
      <span class="slot-left">${slot.available > 0 ? `${slot.available} table${slot.available === 1 ? '' : 's'} left` : 'Fully booked'}</span>
    </button>
  `).join('');

  slotList.querySelectorAll('.slot-card:not(.disabled)').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.slotId;
      selectedSlot = getData(STORAGE_KEYS.slots).find(slot => slot.id === id);
      renderSlots();
      updateSelectedSlotText();
    });
  });

  if (slots.length > visibleSlotCount) showMore?.classList.add('visible');
  else showMore?.classList.remove('visible');
}

function updateSelectedSlotText() {
  const text = document.getElementById('selectedSlotText');
  if (!text) return;
  text.textContent = selectedSlot ? `Selected: ${selectedSlot.time} · ${selectedSlot.type}` : 'No time selected yet.';
}

function calculateBooking() {
  const guests = Number(document.getElementById('guestCount')?.value || 2);
  const tableType = document.getElementById('tableType')?.value || 'Any Available Seat';
  const registeredStudentId = getRegisteredStudentId();
  const manualHasStudentId = Boolean(document.getElementById('hasStudentId')?.checked);
  const manualStudentId = document.getElementById('studentId')?.value.trim() || '';
  const hasStudentId = Boolean(registeredStudentId || manualHasStudentId);
  const studentId = registeredStudentId || manualStudentId;

  const deposit = guests * 1;
  const tableFee = 0; // Bistro seating preference is free; it is a request, not a charged table type.
  const subtotal = deposit + tableFee;
  const discount = hasStudentId && studentId ? subtotal * 0.10 : 0;
  const taxableSubtotal = Math.max(subtotal - discount, 0);
  const serviceFee = taxableSubtotal * 0.03;
  const total = taxableSubtotal + serviceFee;

  return { guests, tableType, hasStudentId, studentId, deposit, tableFee, subtotal, discount, serviceFee, total };
}

function renderCalculation() {
  const box = document.getElementById('calculationBox');
  const totalBox = document.getElementById('calcTotal');
  if (!box || !totalBox) return;
  const c = calculateBooking();
  box.innerHTML = `
    <div class="calc-line"><span>Booking deposit (${c.guests} × RM1)</span><strong>${money(c.deposit)}</strong></div>
    <div class="calc-line"><span>${c.tableType} seating preference</span><strong>Free</strong></div>
    <div class="calc-line"><span>Student discount ${c.discount > 0 ? '(10%)' : '(not applied)'}</span><strong>−${money(c.discount)}</strong></div>
    <div class="calc-line"><span>Service fee 3%</span><strong>${money(c.serviceFee)}</strong></div>
  `;
  totalBox.textContent = money(c.total);
}

async function createBooking(event) {
  event.preventDefault();
  const name = document.getElementById('customerName').value.trim();
  const phone = document.getElementById('customerPhone').value.trim();
  const email = document.getElementById('customerEmail').value.trim();
  const date = document.getElementById('bookingDate').value;
  const specialRequest = document.getElementById('specialRequest').value.trim();
  const c = calculateBooking();

  if (!selectedSlot) return alert('Please select an available time slot first.');
  if (!name || !phone || !email || !date) return alert('Please complete all required customer details.');
  if (c.hasStudentId && !c.studentId) return alert('Please enter your Student ID to apply the student discount.');
  if (!/^01\d{8,9}$/.test(phone.replace(/[-\s]/g, ''))) return alert('Please enter a valid Malaysia mobile number. Example: 0123456789');
  if (!email.includes('@') || !email.includes('.')) return alert('Please enter a valid email address.');

  await syncBookingsFromFirebase();
  renderSlots();

  const latestSlot = getAvailableSlots().find(slot => slot.id === selectedSlot.id);
  const available = latestSlot?.available || 0;
  if (available <= 0) {
    selectedSlot = null;
    renderSlots();
    updateSelectedSlotText();
    return alert('Sorry, this slot is fully booked now. Please choose another available time.');
  }

  selectedSlot = getData(STORAGE_KEYS.slots).find(slot => slot.id === latestSlot.id);

  const id = `HR-${Date.now().toString().slice(-6)}`;
  const currentUser = getCurrentSession();
  const booking = {
    id, customerName: name, phone, email, date,
    slotId: selectedSlot.id, time: selectedSlot.time, slotType: selectedSlot.type,
    guests: c.guests, tableType: c.tableType,
    deposit: c.deposit, tableFee: c.tableFee,
    subtotal: c.subtotal, discount: c.discount, serviceFee: c.serviceFee, total: c.total,
    studentDiscountApplied: c.hasStudentId && Boolean(c.studentId), studentId: c.studentId,
    userId: currentUser?.id || '', userRole: currentUser?.role || 'guest', guestId: currentUser ? '' : getOrCreateGuestId(),
    specialRequest, status: 'Pending', paymentStatus: 'Unpaid', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), firebaseDocId: null
  };

  showBookingConfirmModal(booking, event.target);
}

function showBookingConfirmModal(booking, form) {
  document.getElementById('bookingConfirmOverlay')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'bookingConfirmOverlay';
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <section class="confirm-modal glass-panel" role="dialog" aria-modal="true" aria-labelledby="confirmBookingTitle">
      <button class="modal-close" type="button" aria-label="Close confirmation">×</button>
      <p class="eyebrow">Final check</p>
      <h2 id="confirmBookingTitle">Confirm booking?</h2>
      <p class="muted">Please review the details before inserting this booking into the system database.</p>
      <div class="booking-details-grid compact-details">
        <div class="detail-pill"><span>Name</span><strong>${booking.customerName}</strong></div>
        <div class="detail-pill"><span>Date</span><strong>${booking.date}</strong></div>
        <div class="detail-pill"><span>Time</span><strong>${booking.time}</strong></div>
        <div class="detail-pill"><span>Guests</span><strong>${booking.guests}</strong></div>
        <div class="detail-pill"><span>Student discount</span><strong>${booking.studentDiscountApplied ? 'Applied' : 'Not applied'}</strong></div>
        <div class="detail-pill"><span>Total</span><strong>${money(booking.total)}</strong></div>
      <div class="detail-pill"><span>Payment</span><strong>${booking.paymentStatus || 'Unpaid'}</strong></div>
      </div>
      <div class="confirm-actions">
        <button id="cancelConfirmBooking" class="btn btn-outline" type="button">Cancel</button>
        <button id="finalConfirmBooking" class="btn btn-primary" type="button">Confirm Booking</button>
      </div>
    </section>`;
  document.body.appendChild(overlay);

  overlay.querySelector('.modal-close')?.addEventListener('click', () => overlay.remove());
  overlay.querySelector('#cancelConfirmBooking')?.addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (event) => { if (event.target === overlay) overlay.remove(); });
  overlay.querySelector('#finalConfirmBooking')?.addEventListener('click', async () => finalizeBooking(booking, form, overlay));
}

async function finalizeBooking(booking, form, overlay) {
  const confirmButton = overlay.querySelector('#finalConfirmBooking');
  confirmButton.disabled = true;
  confirmButton.textContent = 'Inserting...';

  const bookings = getData(STORAGE_KEYS.bookings);
  const firebaseDocId = await syncBookingToFirebase(booking);
  const savedBooking = { ...booking, firebaseDocId };
  bookings.push(savedBooking);
  setData(STORAGE_KEYS.bookings, bookings);

  overlay.remove();
  renderSlots();
  renderConfirmation(savedBooking);
  form.reset();
  document.getElementById('bookingDate').value = savedBooking.date;
  prefillCustomerDetails();
  setupBookingStudentDiscountMode();
  selectedSlot = null;
  updateSelectedSlotText();
  renderCalculation();
}

function emailHref(booking) {
  const subject = encodeURIComponent(`Haji Ramlah Booking Confirmation ${booking.id}`);
  const body = encodeURIComponent(`Hello ${booking.customerName},\n\nYour booking request has been recorded.\n\nBooking ID: ${booking.id}\nDate: ${booking.date}\nTime: ${booking.time} (${booking.slotType})\nGuests: ${booking.guests}\nSeating Preference: ${booking.tableType}\nEstimated Total: ${money(booking.total)}\nStatus: ${booking.status}\n\nThank you,\nHaji Ramlah`);
  return `mailto:${booking.email}?subject=${subject}&body=${body}`;
}

function renderConfirmation(booking) {
  const panel = document.getElementById('confirmationPanel');
  if (!panel) return;
  panel.classList.remove('hidden');
  panel.innerHTML = `
    <h2>Booking inserted successfully!</h2>
    <p class="muted">Keep this Booking ID to search, update or cancel later.</p>
    <div class="booking-details-grid">
      <div class="detail-pill"><span>Booking ID</span><strong>${booking.id}</strong></div>
      <div class="detail-pill"><span>Customer</span><strong>${booking.customerName}</strong></div>
      <div class="detail-pill"><span>Date</span><strong>${booking.date}</strong></div>
      <div class="detail-pill"><span>Time</span><strong>${booking.time}</strong></div>
      <div class="detail-pill"><span>Status</span><strong class="status-${booking.status}">${booking.status}</strong></div>
      <div class="detail-pill"><span>Firebase</span><strong>${booking.firebaseDocId ? 'Synced' : 'Local only'}</strong></div>
      <div class="detail-pill"><span>Total</span><strong>${money(booking.total)}</strong></div>
    </div>
    <div class="confirm-actions">
      ${isPaidPayment(booking.paymentStatus) ? `<button class="btn btn-outline" type="button" onclick="window.print()">Print / Save PDF</button>` : `<a class="btn btn-primary" href="${paymentUrl('booking', booking.id)}">Proceed to Demo Payment</a>`}
      <a class="btn btn-outline" href="${emailHref(booking)}">Prepare Email</a>
      <a class="btn btn-ghost" href="my-bookings.html">Manage Booking</a>
    </div>
  `;
  panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function initBookingPage() {
  const date = document.getElementById('bookingDate');
  if (!date) return;
  date.value = todayISO();
  date.min = todayISO();
  ['guestCount', 'bookingDate', 'timeFilter'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', () => {
      selectedSlot = null;
      visibleSlotCount = 8;
      updateSelectedSlotText();
      renderSlots();
      renderCalculation();
      syncBookingsFromFirebase().then(() => renderSlots());
    });
  });
  ['tableType', 'studentId'].forEach(id => document.getElementById(id)?.addEventListener('input', renderCalculation));
  ['tableType'].forEach(id => document.getElementById(id)?.addEventListener('change', renderCalculation));
  const studentCheckbox = document.getElementById('hasStudentId');
  const studentWrap = document.getElementById('studentIdWrap');
  const studentIdInput = document.getElementById('studentId');
  studentCheckbox?.addEventListener('change', () => {
    if (getRegisteredStudentId()) {
      setupBookingStudentDiscountMode();
      renderCalculation();
      return;
    }

    studentWrap?.classList.toggle('hidden', !studentCheckbox.checked);
    if (studentIdInput) studentIdInput.required = studentCheckbox.checked;
    if (!studentCheckbox.checked && studentIdInput) studentIdInput.value = '';
    renderCalculation();
  });
  document.getElementById('showMoreSlots')?.addEventListener('click', () => { visibleSlotCount += 8; renderSlots(); });
  document.getElementById('bookingForm')?.addEventListener('submit', createBooking);
  prefillCustomerDetails();
  setupBookingStudentDiscountMode();
  renderSlots();
  renderCalculation();
  syncBookingsFromFirebase().then(() => {
    renderSlots();
    renderCalculation();
  });
}

function statusClass(status) { return `status-${status}`; }

function renderBookingCard(booking, isAdmin = false) {
  const actions = isAdmin ? '' : `
    <div class="action-row">
      <button class="btn btn-outline" type="button" data-action="update-guests" data-id="${booking.id}">Update Guests</button>
      <button class="btn btn-ghost" type="button" data-action="update-request" data-id="${booking.id}">Update Request</button>
      <a class="btn btn-primary" href="${emailHref(booking)}">Prepare Email</a>
      <button class="btn btn-outline" type="button" onclick="window.print()">Print PDF</button>
      <button class="btn btn-danger" type="button" data-action="cancel" data-id="${booking.id}">Cancel Booking</button>
    </div>`;

  return `
    <article class="booking-list-card">
      <div class="booking-list-head">
        <div><h3>${booking.id} · ${booking.customerName}</h3><p class="muted">${booking.email} · ${booking.phone}</p></div>
        <span class="status-chip ${statusClass(booking.status)}">${booking.status}</span>
      </div>
      <div class="booking-details-grid">
        <div class="detail-pill"><span>Date</span><strong>${booking.date}</strong></div>
        <div class="detail-pill"><span>Time</span><strong>${booking.time} ${booking.slotType}</strong></div>
        <div class="detail-pill"><span>Guests</span><strong>${booking.guests}</strong></div>
        <div class="detail-pill"><span>Seating</span><strong>${booking.tableType}</strong></div>
        <div class="detail-pill"><span>Total</span><strong>${money(booking.total)}</strong></div>
        <div class="detail-pill"><span>Student Discount</span><strong>${booking.studentDiscountApplied ? 'Yes' : 'No'}</strong></div>
      </div>
      <p class="muted"><strong>Request:</strong> ${booking.specialRequest || 'None'}</p>
      ${actions}
    </article>`;
}

function recalcExistingBooking(booking) {
  const guests = Number(booking.guests || 2);
  const deposit = guests * 1;
  const tableFee = 0;
  const subtotal = deposit + tableFee;
  const discount = booking.studentDiscountApplied ? subtotal * 0.10 : 0;
  const serviceFee = Math.max(subtotal - discount, 0) * 0.03;
  return { ...booking, deposit, tableFee, subtotal, discount, serviceFee, total: Math.max(subtotal - discount, 0) + serviceFee, updatedAt: new Date().toISOString() };
}

function initMyBookingsPage() {
  const list = document.getElementById('customerBookingList');
  const search = document.getElementById('bookingSearch');
  if (!list) return;

  function render() {
    const term = (search?.value || '').toLowerCase().trim();
    const bookings = getData(STORAGE_KEYS.bookings)
      .filter(bookingBelongsToCurrentViewer)
      .filter(b => !term || `${b.id} ${b.phone} ${b.customerName}`.toLowerCase().includes(term))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    if (!bookings.length) {
      list.innerHTML = `<div class="empty-state">${myBookingsEmptyMessage()}</div>`;
      return;
    }

    list.innerHTML = bookings.map(b => renderBookingCard(b)).join('');
    list.querySelectorAll('[data-action]').forEach(btn => btn.addEventListener('click', handleCustomerAction));
  }

  async function handleCustomerAction(e) {
    const id = e.currentTarget.dataset.id;
    const action = e.currentTarget.dataset.action;
    let bookings = getData(STORAGE_KEYS.bookings);
    const index = bookings.findIndex(b => b.id === id && bookingBelongsToCurrentViewer(b));
    if (index < 0) return alert('This booking does not belong to the current account/session.');

    if (action === 'update-guests') {
      const newGuests = Number(prompt('Enter new guest count between 1 and 8:', bookings[index].guests));
      if (!newGuests || newGuests < 1 || newGuests > 8) return alert('Guest count must be between 1 and 8.');
      bookings[index].guests = newGuests;
      bookings[index].status = bookings[index].status === 'Cancelled' ? 'Cancelled' : 'Pending';
      bookings[index] = recalcExistingBooking(bookings[index]);
    }

    if (action === 'update-request') {
      const newRequest = prompt('Update special request:', bookings[index].specialRequest || '');
      if (newRequest === null) return;
      bookings[index].specialRequest = newRequest.trim();
      bookings[index].updatedAt = new Date().toISOString();
    }

    if (action === 'cancel') {
      if (!confirm('Cancel this booking?')) return;
      bookings[index].status = 'Cancelled';
      bookings[index].updatedAt = new Date().toISOString();
    }

    setData(STORAGE_KEYS.bookings, bookings);
    render();
    await updateBookingInFirebase(bookings[index]);
  }

  search?.addEventListener('input', render);
  document.getElementById('resetBookingsSearch')?.addEventListener('click', () => { search.value = ''; render(); });
  render();
  syncBookingsFromFirebase().then(render);
}

async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function initLoginPage() {
  const form = document.getElementById('loginForm');
  const msg = document.getElementById('loginMessage');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const identifier = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    if (!identifier || !password) return;

    const hash = await sha256(password);

    if (identifier.toLowerCase() === ADMIN_EMAIL && hash === ADMIN_HASH) {
      setCurrentSession({ role: 'admin', id: 'admin', name: 'Admin', email: ADMIN_EMAIL, time: Date.now() });
      msg.textContent = 'Admin login success. Redirecting to dashboard...';
      msg.className = 'form-message success';
      renderRoleBasedNavigation();
      setTimeout(() => location.href = 'admin.html', 600);
      return;
    }

    const user = await findUserAccount(identifier);
    if (user && user.passwordHash === hash) {
      setCurrentSession({
        role: 'user',
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        studentId: user.studentId || '',
        firebaseDocId: user.firebaseDocId || null,
        time: Date.now()
      });
      msg.textContent = 'User login success. Redirecting to main website...';
      msg.className = 'form-message success';
      renderRoleBasedNavigation();
      setTimeout(() => location.href = 'home.html', 600);
      return;
    }

    msg.textContent = 'Invalid account or password. Register first if you are a new user.';
    msg.className = 'form-message error';
  });
}

function initRegisterPage() {
  const form = document.getElementById('registerForm');
  const msg = document.getElementById('registerMessage');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim().toLowerCase();
    const phone = document.getElementById('registerPhone').value.trim();
    const studentId = document.getElementById('registerStudentId')?.value.trim() || '';
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (!name || !email || !phone || !password || !confirmPassword) {
      msg.textContent = 'Please complete all required fields.';
      msg.className = 'form-message error';
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      msg.textContent = 'Please enter a valid email address.';
      msg.className = 'form-message error';
      return;
    }
    if (!/^01\d{8,9}$/.test(phone.replace(/[-\s]/g, ''))) {
      msg.textContent = 'Please enter a valid Malaysia mobile number. Example: 0123456789';
      msg.className = 'form-message error';
      return;
    }
    if (password.length < 6) {
      msg.textContent = 'Password must be at least 6 characters.';
      msg.className = 'form-message error';
      return;
    }
    if (password !== confirmPassword) {
      msg.textContent = 'Passwords do not match.';
      msg.className = 'form-message error';
      return;
    }

    const existing = await findUserAccount(email) || await findUserAccount(phone);
    if (existing) {
      msg.textContent = 'This email or phone number is already registered. Please login instead.';
      msg.className = 'form-message error';
      return;
    }

    const passwordHash = await sha256(password);
    const user = {
      id: `USR-${Date.now().toString().slice(-6)}`,
      role: 'user',
      name,
      email,
      phone,
      studentId,
      passwordHash,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      firebaseDocId: null
    };

    msg.textContent = 'Creating account...';
    msg.className = 'form-message';

    const firebaseDocId = await syncUserToFirebase(user);
    const savedUser = { ...user, firebaseDocId };
    const users = getData(STORAGE_KEYS.users);
    users.push(savedUser);
    setData(STORAGE_KEYS.users, users);

    setCurrentSession({
      role: 'user',
      id: savedUser.id,
      name: savedUser.name,
      email: savedUser.email,
      phone: savedUser.phone,
      studentId: savedUser.studentId || '',
      firebaseDocId: savedUser.firebaseDocId || null,
      time: Date.now()
    });

    msg.textContent = firebaseDocId ? 'Account created and synced to Firebase. Redirecting...' : 'Account created locally. Firebase sync failed, but you can still login for demo.';
    msg.className = firebaseDocId ? 'form-message success' : 'form-message error';
    renderRoleBasedNavigation();
    setTimeout(() => location.href = 'home.html', 900);
  });
}

function requireAdmin() {
  if (!isAdminSession()) {
    location.href = 'login.html';
    return false;
  }
  return true;
}
function getDataFromSession(key) {
  try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; }
}

function drawChart(bookings) {
  const canvas = document.getElementById('bookingChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const statuses = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];
  const counts = statuses.map(status => bookings.filter(b => b.status === status).length);
  const max = Math.max(1, ...counts);
  const colors = ['#ffd400', '#00ff90', '#ff5364', '#7dc7ff'];
  const padding = 40;
  const chartW = canvas.width - padding * 2;
  const chartH = canvas.height - padding * 2;
  const barW = chartW / statuses.length - 22;

  ctx.fillStyle = '#f7f1d6';
  ctx.font = 'bold 15px Poppins, Arial';
  ctx.fillText('Booking Status Analytics', padding, 28);

  statuses.forEach((status, i) => {
    const x = padding + i * (chartW / statuses.length) + 10;
    const h = (counts[i] / max) * (chartH - 40);
    const y = padding + chartH - h;
    ctx.fillStyle = colors[i];
    ctx.shadowColor = colors[i];
    ctx.shadowBlur = 18;
    roundRect(ctx, x, y, barW, h, 12, true);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#f7f1d6';
    ctx.font = 'bold 20px Poppins, Arial';
    ctx.textAlign = 'center';
    ctx.fillText(counts[i], x + barW / 2, y - 10);
    ctx.font = 'bold 12px Poppins, Arial';
    ctx.fillText(status, x + barW / 2, padding + chartH + 25);
  });
  ctx.textAlign = 'start';
}



function drawWeeklyRevenueChart(records) {
  const canvas = document.getElementById('weeklyRevenueChart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  function localISO(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function revenueDate(record) {
    // Revenue should be counted based on payment date if available.
    // Fallbacks are used for older prototype records.
    return (
      (record.paidAt || '').slice(0, 10) ||
      (record.createdAt || '').slice(0, 10) ||
      record.date ||
      ''
    );
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Monday = start of week. If today is Sunday, use the previous Monday.
  const dayNumber = today.getDay(); // Sunday 0, Monday 1, ...
  const daysSinceMonday = (dayNumber + 6) % 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - daysSinceMonday);

  const days = [];
  for (let d = new Date(monday); d <= today; d.setDate(d.getDate() + 1)) {
    const current = new Date(d);
    const iso = localISO(current);
    const label = current.toLocaleDateString('en-GB', { weekday: 'short' });

    const revenue = records
      .filter(record => {
        const status = record.status || record.orderStatus || '';
        if (status === 'Cancelled') return false;
        if (!isPaidPayment(record.paymentStatus)) return false;
        return revenueDate(record) === iso;
      })
      .reduce((sum, record) => sum + Number(record.total || 0), 0);

    days.push({ label, iso, revenue });
  }

  const max = Math.max(1, ...days.map(day => day.revenue));
  const padding = 42;
  const chartW = canvas.width - padding * 2;
  const chartH = canvas.height - padding * 2;
  const slotW = chartW / Math.max(days.length, 1);
  const barW = Math.max(34, Math.min(70, slotW - 18));

  ctx.fillStyle = '#f7f1d6';
  ctx.font = 'bold 15px Poppins, Arial';
  ctx.textAlign = 'left';
  ctx.fillText('Weekly Revenue (This Week)', padding, 28);

  ctx.font = '12px Poppins, Arial';
  ctx.fillStyle = '#cfc3a0';
  ctx.fillText('Paid bookings + paid online orders from Monday until today', padding, 46);

  days.forEach((day, i) => {
    const x = padding + i * slotW + (slotW - barW) / 2;
    const h = day.revenue > 0 ? Math.max(10, (day.revenue / max) * (chartH - 62)) : 4;
    const y = padding + chartH - h;

    ctx.fillStyle = day.revenue > 0 ? '#ffd400' : 'rgba(255, 212, 0, 0.18)';
    ctx.shadowColor = day.revenue > 0 ? '#ffd400' : 'transparent';
    ctx.shadowBlur = day.revenue > 0 ? 18 : 0;
    roundRect(ctx, x, y, barW, h, 10, true);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#f7f1d6';
    ctx.font = 'bold 11px Poppins, Arial';
    ctx.textAlign = 'center';
    ctx.fillText(day.label, x + barW / 2, padding + chartH + 23);

    ctx.fillStyle = day.revenue > 0 ? '#f7f1d6' : '#8f8669';
    ctx.fillText(money(day.revenue), x + barW / 2, Math.max(60, y - 8));
  });

  if (days.every(day => day.revenue === 0)) {
    ctx.fillStyle = '#cfc3a0';
    ctx.font = 'bold 14px Poppins, Arial';
    ctx.textAlign = 'center';
    ctx.fillText('No paid revenue recorded yet for this week.', canvas.width / 2, canvas.height / 2);
  }

  ctx.textAlign = 'start';
}


function roundRect(ctx, x, y, width, height, radius, fill) {
  if (height < radius * 2) radius = Math.max(0, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  if (fill) ctx.fill();
}



function renderAdminOrderRow(order) {
  const itemSummary = order.items.map(item => `${item.qty}× ${item.name}`).join('<br>');
  const orderStatuses = ['Pending', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
  const statusOptions = orderStatuses
    .map(status => `<option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>`)
    .join('');

  return `
    <tr>
      <td><strong>${order.id}</strong></td>
      <td>${order.customerName}<br><small>${order.phone}</small></td>
      <td>${itemSummary}</td>
      <td>${order.orderMethod}</td>
      <td>${order.paymentStatus}</td>
      <td>${money(order.total)}</td>
      <td>
        <select class="admin-status-select order-status-select" data-order-status="${order.id}">
          ${statusOptions}
        </select>
      </td>
      <td>
        <div class="table-actions">
          <button class="btn btn-primary" data-print-order="${order.id}" type="button">Receipt</button>
          <button class="btn btn-danger" data-delete-order="${order.id}" type="button">Delete</button>
        </div>
      </td>
    </tr>`;
}



function initAdminPage() {
  if (!requireAdmin()) return;
  const table = document.getElementById('adminBookingTable');
  const orderTable = document.getElementById('adminOrderTable');
  const search = document.getElementById('adminSearch');
  const filter = document.getElementById('adminStatusFilter');
  if (!table) return;

  function filteredBookings() {
    const term = (search?.value || '').toLowerCase();
    const status = filter?.value || 'all';
    return getData(STORAGE_KEYS.bookings).filter(b => {
      const matchesTerm = !term || `${b.id} ${b.customerName} ${b.phone} ${b.email} ${b.status}`.toLowerCase().includes(term);
      const matchesStatus = status === 'all' || b.status === status;
      return matchesTerm && matchesStatus;
    }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  function render() {
    const all = getData(STORAGE_KEYS.bookings);
    const allOrders = getData(STORAGE_KEYS.orders);
    const bookings = filteredBookings();
    const bookingRevenue = all.filter(b => b.status !== 'Cancelled' && isPaidPayment(b.paymentStatus)).reduce((sum, b) => sum + Number(b.total || 0), 0);
    const orderRevenue = allOrders.filter(o => isPaidPayment(o.paymentStatus)).reduce((sum, o) => sum + Number(o.total || 0), 0);
    document.getElementById('statTotal').textContent = all.length;
    document.getElementById('statPending').textContent = all.filter(b => b.status === 'Pending').length;
    document.getElementById('statConfirmed').textContent = all.filter(b => b.status === 'Confirmed').length;
    const statBookingRevenue = document.getElementById('statBookingRevenue');
    if (statBookingRevenue) statBookingRevenue.textContent = money(bookingRevenue);
    document.getElementById('statRevenue').textContent = money(bookingRevenue + orderRevenue);
    const statOrders = document.getElementById('statOrders');
    const statOrderRevenue = document.getElementById('statOrderRevenue');
    if (statOrders) statOrders.textContent = allOrders.length;
    if (statOrderRevenue) statOrderRevenue.textContent = money(orderRevenue);
    drawChart(all);
    drawWeeklyRevenueChart([...all, ...allOrders.map(o => ({ ...o, date: (o.createdAt || '').slice(0,10), status: o.status || 'Completed', total: o.total }))]);

    if (!bookings.length) {
      table.innerHTML = `<tr><td colspan="8">No bookings found.</td></tr>`;
      return;
    }

    table.innerHTML = bookings.map(b => `
      <tr>
        <td><strong>${b.id}</strong></td>
        <td>${b.customerName}<br><small>${b.phone}</small></td>
        <td>${b.date}</td>
        <td>${b.time}<br><small>${b.slotType}</small></td>
        <td>${b.guests}</td>
        <td>${money(b.total)}<br><small>${b.paymentStatus || 'Unpaid'}</small></td>
        <td>
          <select class="admin-status-select" data-id="${b.id}">
            ${['Pending','Confirmed','Cancelled','Completed'].map(s => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </td>
        <td><div class="table-actions"><a class="btn btn-primary" href="${emailHref(b)}">Email</a><button class="btn btn-danger" data-delete="${b.id}" type="button">Delete</button></div></td>
      </tr>`).join('');

    table.querySelectorAll('.admin-status-select').forEach(select => select.addEventListener('change', (e) => updateBookingStatus(e.target.dataset.id, e.target.value)));
    table.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', () => deleteBooking(btn.dataset.delete)));

    if (orderTable) {
      const orders = getData(STORAGE_KEYS.orders).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      if (!orders.length) {
        orderTable.innerHTML = `<tr><td colspan="8">No online food orders found.</td></tr>`;
      } else {
        orderTable.innerHTML = orders.map(order => renderAdminOrderRow(order)).join('');
      }
      orderTable.querySelectorAll('[data-order-status]').forEach(select => select.addEventListener('change', (e) => updateOnlineOrderStatus(e.target.dataset.orderStatus, e.target.value)));
      orderTable.querySelectorAll('[data-print-order]').forEach(btn => btn.addEventListener('click', () => printOnlineOrderReceipt(btn.dataset.printOrder)));
      orderTable.querySelectorAll('[data-delete-order]').forEach(btn => btn.addEventListener('click', () => deleteOnlineOrder(btn.dataset.deleteOrder)));
    }
  }

  async function updateBookingStatus(id, status) {
    const bookings = getData(STORAGE_KEYS.bookings).map(b => b.id === id ? { ...b, status, updatedAt: new Date().toISOString() } : b);
    const updatedBooking = bookings.find(b => b.id === id);
    setData(STORAGE_KEYS.bookings, bookings);
    render();
    if (updatedBooking) await updateBookingInFirebase(updatedBooking);
  }

  async function deleteBooking(id) {
    const bookings = getData(STORAGE_KEYS.bookings);
    const booking = bookings.find(b => b.id === id);
    if (!booking) return;
    if (!confirm(`Delete booking ${id}? This removes the record from localStorage and Firebase Firestore if it is synced.`)) return;

    const deleteButton = table.querySelector(`[data-delete="${id}"]`);
    if (deleteButton) {
      deleteButton.disabled = true;
      deleteButton.textContent = 'Deleting...';
    }

    const firebaseDeleted = await deleteBookingFromFirebase(booking);
    setData(STORAGE_KEYS.bookings, bookings.filter(b => b.id !== id));
    render();
    if (booking.firebaseDocId && !firebaseDeleted) {
      alert('Booking removed locally, but Firebase delete failed. Check Firestore rules or internet connection.');
    }
  }


  async function updateOnlineOrderStatus(id, status) {
    const orders = getData(STORAGE_KEYS.orders).map(order =>
      order.id === id ? { ...order, status, updatedAt: new Date().toISOString() } : order
    );

    const updatedOrder = orders.find(order => order.id === id);
    setData(STORAGE_KEYS.orders, orders);
    render();

    if (updatedOrder) {
      const firebaseUpdated = await updateOrderInFirebase(updatedOrder);
      if (updatedOrder.firebaseDocId && !firebaseUpdated) {
        alert('Order status updated locally, but Firebase update failed. Check Firestore rules or internet connection.');
      }
    }
  }

  function printOnlineOrderReceipt(id) {
    const order = getData(STORAGE_KEYS.orders).find(order => order.id === id);
    if (!order) return alert('Order not found.');

    const itemRows = order.items.map(item => `
      <tr>
        <td>${item.name}</td>
        <td style="text-align:center;">${item.qty}</td>
        <td style="text-align:right;">${money(item.lineTotal)}</td>
      </tr>
    `).join('');

    const receiptWindow = window.open('', '_blank', 'width=720,height=850');
    if (!receiptWindow) return alert('Please allow pop-ups to print the receipt.');

    receiptWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt ${order.id}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 32px; color: #111; }
          h1 { margin: 0 0 6px; }
          .muted { color: #666; }
          .box { border: 1px solid #ddd; border-radius: 14px; padding: 18px; margin: 18px 0; }
          table { width: 100%; border-collapse: collapse; margin-top: 14px; }
          th, td { padding: 10px; border-bottom: 1px solid #eee; text-align: left; }
          .total { font-size: 1.35rem; font-weight: 800; text-align: right; margin-top: 18px; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>Haji Ramlah</h1>
        <p class="muted">Online Food Order Receipt</p>

        <div class="box">
          <strong>Order ID:</strong> ${order.id}<br>
          <strong>Customer:</strong> ${order.customerName}<br>
          <strong>Phone:</strong> ${order.phone}<br>
          <strong>Method:</strong> ${order.orderMethod}<br>
          <strong>Payment:</strong> ${order.paymentStatus}<br>
          <strong>Status:</strong> ${order.status}<br>
          <strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}
        </div>

        <table>
          <thead>
            <tr><th>Item</th><th style="text-align:center;">Qty</th><th style="text-align:right;">Amount</th></tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <div class="box">
          <p><strong>Subtotal:</strong> ${money(order.subtotal || 0)}</p>
          <p><strong>Student Discount:</strong> ${money(order.discount || 0)}</p>
          <p><strong>Service Fee:</strong> ${money(order.serviceFee || 0)}</p>
          <p><strong>Delivery Fee:</strong> ${money(order.deliveryFee || 0)}</p>
          <p class="total">Total: ${money(order.total || 0)}</p>
        </div>

        <button onclick="window.print()">Print Receipt</button>
      </body>
      </html>
    `);

    receiptWindow.document.close();
    receiptWindow.focus();
  }


  async function deleteOnlineOrder(id) {
    const orders = getData(STORAGE_KEYS.orders);
    const order = orders.find(o => o.id === id);
    if (!order) return;
    if (!confirm(`Delete online order ${id}? This removes the order from localStorage and Firebase Firestore if it is synced.`)) return;

    const deleteButton = orderTable?.querySelector(`[data-delete-order="${id}"]`);
    if (deleteButton) {
      deleteButton.disabled = true;
      deleteButton.textContent = 'Deleting...';
    }

    const firebaseDeleted = await deleteOrderFromFirebase(order);
    setData(STORAGE_KEYS.orders, orders.filter(o => o.id !== id));
    render();
    if (order.firebaseDocId && !firebaseDeleted) {
      alert('Order removed locally, but Firebase delete failed. Check Firestore rules or internet connection.');
    }
  }

  search?.addEventListener('input', render);
  filter?.addEventListener('change', render);
  document.getElementById('logoutBtn')?.addEventListener('click', () => { clearCurrentSession(); location.href = 'login.html'; });
  document.getElementById('printReportBtn')?.addEventListener('click', () => window.print());
  document.getElementById('exportCsvBtn')?.addEventListener('click', exportCsv);
  render();
  syncBookingsFromFirebase().then(render);
}

function exportCsv() {
  const bookings = getData(STORAGE_KEYS.bookings);
  const headers = ['Booking ID','Customer','Phone','Email','Date','Time','Slot Type','Guests','Seating Preference','Total','Status'];
  const rows = bookings.map(b => [b.id, b.customerName, b.phone, b.email, b.date, b.time, b.slotType, b.guests, b.tableType, Number(b.total).toFixed(2), b.status]);
  const csv = [headers, ...rows].map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'haji-ramlah-bookings.csv';
  a.click();
  URL.revokeObjectURL(url);
}

function initFaqPage() {
  const faqList = document.getElementById('faqList');
  if (!faqList) return;
  const faqs = [
    ['What is Demo Payment?', 'Demo Payment simulates an online payment gateway for prototype demonstration. It updates payment status to Paid (Demo), but no real money is charged.'],
    ['Can I book a table without ordering food first?', 'Yes. For a bistro-style restaurant, customers normally book a table first, arrive at the restaurant, and order food at the counter or with staff.'],
    ['What is Seating Preference?', 'Seating Preference lets customers request Any Available Seat, Indoor Seating, Outdoor Seating, Near Window, or Family Area. Final seating still depends on availability when customers arrive.'],
    ['Does seating preference add extra charges?', 'No. Seating preference is treated as a request only. The booking estimate is based on deposit, student discount, and service fee.'],
    ['Can customers order food online?', 'Yes. The Online Order page works best as a takeaway or pre-order feature. Customers can add menu items to cart, apply discount, and complete demo payment.'],
    ['Can I dine in and order later?', 'Yes. Customers can view the menu first, book a table, then order food when they arrive at Haji Ramlah.'],
    ['How does Student ID discount work for registered users?', 'If a registered user has a Student ID saved in the account, the booking page automatically applies the student discount without asking for the ID again.'],
    ['How does Student ID discount work for guests?', 'Guests can manually tick the Student ID option and enter their Student ID during booking or order checkout.'],
    ['How do I make a reservation?', 'Open the Booking page, choose guest count, date, time slot and seating preference, then complete the customer details and submit the form.'],
    ['How does table availability work?', 'The system checks active bookings for the selected date and slot. When a slot reaches 0 tables left, the button becomes dark and cannot be selected.'],
    ['Can I update my booking later?', 'Yes. Go to My Bookings, search your booking, then update guest count or special request. Logged-in users only see their own bookings.'],
    ['Can guests see other customers’ bookings?', 'No. Guest users only see bookings created in their own browser guest session. Registered users only see bookings linked to their account.'],
    ['Can I cancel my booking?', 'Yes. Customers can cancel from My Bookings. Admin can also update status or delete records from the admin dashboard.'],
    ['What can admin do with online food orders?', 'Admin can view orders, change order status, print receipts and delete order records if needed.'],
    ['Can admin add new menu items?', 'Yes. Admin can open the Menu Preview page and use the Admin Menu Control form to add new food items with name, category, price, emoji and description.'],
    ['Where is the menu stored?', 'Menu items are stored in browser localStorage for the prototype and new admin-added items can also sync to the Firebase menuItems collection when Firebase access is available.'],
    ['Is this connected to a real database?', 'The system uses browser localStorage for stable presentation data and can sync bookings, orders, users and menu items to Firebase Firestore when rules allow access.'],
    ['Does the system calculate payment?', 'Yes. Booking calculates deposit-based estimates, while Online Order calculates subtotal, student discount, service fee, delivery fee and total amount.'],
    ['Does the system support email or receipt?', 'Yes. Booking can prepare an email-style confirmation, while online orders can generate a printable receipt from the admin dashboard.'],
    ['Can admin generate a report?', 'Yes. Admin can view status and revenue graphs, export CSV and use Print / PDF for the booking report.'],
    ['What is the admin login?', 'The admin account uses the registered admin email and password set for this prototype. Admin controls only appear after admin login.']
  ]
  faqList.innerHTML = faqs.map((faq, index) => `
    <article class="faq-item ${index === 0 ? 'open' : ''}">
      <button class="faq-question" type="button"><span>${faq[0]}</span><span>${index === 0 ? '−' : '+'}</span></button>
      <div class="faq-answer">${faq[1]}</div>
    </article>
  `).join('');

  faqList.querySelectorAll('.faq-question').forEach(button => button.addEventListener('click', () => {
    const item = button.closest('.faq-item');
    const isOpen = item.classList.contains('open');
    faqList.querySelectorAll('.faq-item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq-question span:last-child').textContent = '+';
    });
    if (!isOpen) {
      item.classList.add('open');
      button.querySelector('span:last-child').textContent = '−';
    }
  }));
}

function initHomeAnimations() {
  document.querySelectorAll('.feature-card, .epic-card, .cta-strip').forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.feature-card, .epic-card, .cta-strip').forEach(el => observer.observe(el));
}

seedDatabase();
initNavigation();

if (page === 'home') initHomeAnimations();
if (page === 'menu') initMenuPage();
if (page === 'order') initOrderPage();
if (page === 'booking') initBookingPage();
if (page === 'myBookings') initMyBookingsPage();
if (page === 'login') initLoginPage();
if (page === 'register') initRegisterPage();
if (page === 'admin') initAdminPage();
if (page === 'faq') initFaqPage();
if (page === 'payment') initPaymentDemoPage();


function setupRestaurantStatus() {
  const statusElements = document.querySelectorAll(
    '[data-restaurant-status], .restaurant-status, #restaurantStatus, #openStatus, #openingStatus'
  );

  const timeElements = document.querySelectorAll(
    '[data-restaurant-time], .restaurant-time, #restaurantTime, #openTime, #openingTime'
  );

  const labelElements = document.querySelectorAll(
    '[data-opening-label], .opening-label, #openingLabel'
  );

  if (!statusElements.length && !timeElements.length && !labelElements.length) return;

  const updateStatus = () => {
    const now = new Date();
    const malaysiaFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

    const parts = malaysiaFormatter.formatToParts(now);
    const hour = Number(parts.find(part => part.type === 'hour')?.value || 0);
    const minute = Number(parts.find(part => part.type === 'minute')?.value || 0);
    const currentMinutes = hour * 60 + minute;

    const openMinutes = 7 * 60;      // 7:00 AM
    const closeMinutes = 24 * 60;    // 12:00 AM midnight
    const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;

    const currentTime = new Intl.DateTimeFormat('en-MY', {
      timeZone: 'Asia/Kuala_Lumpur',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(now);

    const mainText = isOpen ? 'Open until 12AM' : 'Closed now';
    const subText = isOpen
      ? `Kitchen is open now • Malaysia time ${currentTime}`
      : currentMinutes < openMinutes
        ? `Opening at 7AM today • Malaysia time ${currentTime}`
        : `Opening again at 7AM tomorrow • Malaysia time ${currentTime}`;

    statusElements.forEach(element => {
      element.textContent = mainText;
      element.classList.toggle('is-open', isOpen);
      element.classList.toggle('is-closed', !isOpen);
    });

    timeElements.forEach(element => {
      element.textContent = subText;
    });

    labelElements.forEach(element => {
      element.textContent = 'Today status';
    });
  };

  updateStatus();
  setInterval(updateStatus, 30000);
}


document.addEventListener('DOMContentLoaded', () => {
  setupBrandHomeLink();
  setupScrollProgressBar();
setupRestaurantStatus();
});
