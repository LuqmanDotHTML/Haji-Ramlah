// Online order page: menu, cart, totals and checkout.
(() => {
  const CART_KEY = 'hr_cart_v1';
  const list = $('#orderMenuList');
  const search = $('#orderSearch');
  const method = $('#orderMethod');
  const form = $('#onlineOrderForm');

  let category = 'All';
  let menu = [];
  // The cart is kept while the tab is open, so changing page does not empty it.
  let cart = loadCart();

  function loadCart() {
    try { return JSON.parse(sessionStorage.getItem(CART_KEY)) || {}; } catch { return {}; }
  }

  const discount = studentDiscount({
    checkbox: $('#orderHasStudentId'),
    wrap: $('#orderStudentIdWrap'),
    input: $('#orderStudentId'),
    note: $('#orderStudentNote'),
    onChange: () => renderCart()
  });

  function cartItems() {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const item = menu.find(entry => entry.id === id && entry.available !== false);
        return item && { id, name: item.name, category: item.category, price: item.price, qty, lineTotal: round2(qty * item.price) };
      })
      .filter(Boolean);
  }

  function totals() {
    return Pricing.order(cartItems(), method.value, Boolean(discount.studentId()));
  }

  function renderMenu() {
    renderCategoryChips($('#orderCategories'), menu, category, picked => { category = picked; renderMenu(); });

    const shown = filterDishes(menu.filter(item => item.available !== false), search.value, category);
    list.innerHTML = shown.map(item => {
      const qty = cart[item.id] || 0;
      const control = qty
        ? `<span class="stepper">
             <button type="button" data-sub="${esc(item.id)}" aria-label="Remove one ${esc(item.name)}">−</button>
             <strong>${qty}</strong>
             <button type="button" data-add="${esc(item.id)}" aria-label="Add one ${esc(item.name)}">+</button>
           </span>`
        : `<button class="btn btn-soft btn-sm" type="button" data-add="${esc(item.id)}">+ Add</button>`;
      return dishCard(item, `<span class="price">${money(item.price)}</span>${control}`);
    }).join('') || '<div class="empty">No dishes found. Try another search word or category.</div>';
  }

  function renderCart() {
    const items = cartItems();
    $('#orderCartList').innerHTML = items.map(item => `
      <div class="cart-item">
        <div><strong>${esc(item.name)}</strong><small>${item.qty} × ${money(item.price)}</small></div>
        <div class="right">
          <strong>${money(item.lineTotal)}</strong><br>
          <button class="link-btn" type="button" data-remove="${esc(item.id)}">Remove</button>
        </div>
      </div>`).join('') || '<div class="empty small">Your cart is empty. Add some food from the menu.</div>';

    const sum = totals();
    $('#orderSubtotal').textContent = money(sum.subtotal);
    $('#orderDiscount').textContent = `−${money(sum.discount)}`;
    $('#orderServiceFee').textContent = money(sum.serviceFee);
    $('#orderDeliveryFee').textContent = money(sum.deliveryFee);
    $('#orderTotal').textContent = money(sum.total);
  }

  function setQty(id, qty) {
    if (qty > 0) cart[id] = qty;
    else delete cart[id];
    sessionStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderMenu();
    renderCart();
  }

  list.addEventListener('click', event => {
    const button = event.target.closest('[data-add], [data-sub]');
    if (!button) return;
    const id = button.dataset.add || button.dataset.sub;
    setQty(id, (cart[id] || 0) + (button.dataset.add ? 1 : -1));
  });

  $('#orderCartList').addEventListener('click', event => {
    const button = event.target.closest('[data-remove]');
    if (button) setQty(button.dataset.remove, 0);
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const items = cartItems();
    const name = $('#orderCustomerName').value.trim();
    const phone = $('#orderCustomerPhone').value.trim();
    const email = $('#orderCustomerEmail').value.trim();

    if (!items.length) return toast('Please add at least one dish to your cart.', 'error');
    if (!name || !phone || !email) return toast('Please fill in your name, phone and email.', 'error');
    if (!isValidPhone(phone)) return toast('Enter a Malaysian mobile number, for example 0123456789.', 'error');
    if (!isValidEmail(email)) return toast('Please enter a valid email address.', 'error');
    if (discount.wanted() && !discount.studentId()) return toast('Enter your Student ID to get the discount.', 'error');

    const sum = totals();
    const confirmed = await openModal({
      title: 'Confirm your order',
      message: 'Check the details below. Payment is on the next page.',
      body: `
        <div class="lines">
          ${items.map(item => `<div class="line"><span>${item.qty} × ${esc(item.name)}</span><strong>${money(item.lineTotal)}</strong></div>`).join('')}
        </div>
        ${detailGrid([['Name', name], ['Method', method.value], ['Student discount', sum.discount ? 'Applied' : 'Not applied']])}
        <div class="total"><span>Total to pay</span><strong>${money(sum.total)}</strong></div>`,
      confirmText: 'Continue to payment'
    });
    if (!confirmed) return;

    const now = new Date().toISOString();
    const order = await DB.insert('orders', {
      id: await DB.newId('orders', 'ORD'),
      customerName: name,
      phone,
      email,
      orderMethod: method.value,
      items,
      ...sum,
      studentDiscountApplied: sum.discount > 0,
      studentId: discount.studentId(),
      ...ownerFields(),
      notes: $('#orderNotes').value.trim(),
      status: 'Pending Payment',
      paymentStatus: 'Unpaid',
      paymentMethod: '',
      paidAt: '',
      createdAt: now,
      updatedAt: now
    });

    cart = {};
    sessionStorage.removeItem(CART_KEY);
    location.href = paymentUrl('order', order.id);
  });

  // With an empty cart, say so before asking for any details.
  $('#checkoutBtn').addEventListener('click', event => {
    if (cartItems().length) return;
    event.preventDefault();
    toast('Please add at least one dish to your cart.', 'error');
  });

  search.addEventListener('input', renderMenu);
  method.addEventListener('change', renderCart);

  (async () => {
    menu = await DB.list('menu');
    prefill({ name: '#orderCustomerName', phone: '#orderCustomerPhone', email: '#orderCustomerEmail' });
    discount.apply();
    renderMenu();
  })();
})();
