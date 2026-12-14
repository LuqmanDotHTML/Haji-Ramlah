// Booking page: pick a time slot, fill in details, confirm.
(() => {
  const form = $('#bookingForm');
  const dateInput = $('#bookingDate');
  const guests = $('#guestCount');
  const timeFrom = $('#timeFilter');
  const seating = $('#tableType');
  const slotList = $('#slotList');
  const result = $('#confirmationPanel');

  let slots = [];
  let selectedId = null;

  const discount = studentDiscount({
    checkbox: $('#hasStudentId'),
    wrap: $('#studentIdWrap'),
    input: $('#studentId'),
    note: $('#studentNote'),
    onChange: () => renderSummary()
  });

  const nowTime = () => new Date().toTimeString().slice(0, 5);
  const quote = () => Pricing.booking(Number(guests.value), Boolean(discount.studentId()));

  /** Adds how many tables are left, and whether the time has already passed. */
  async function availability(date) {
    const bookings = await DB.list('bookings');
    return slots.map(slot => {
      const taken = bookings.filter(b => b.date === date && b.slotId === slot.id && b.status !== 'Cancelled').length;
      const left = Math.max(slot.capacity - taken, 0);
      const passed = date < localISO() || (date === localISO() && slot.time <= nowTime());
      return { ...slot, left, passed, open: left > 0 && !passed };
    });
  }

  async function renderSlots() {
    const all = await availability(dateInput.value);
    if (!all.some(slot => slot.id === selectedId && slot.open)) selectedId = null;

    const shown = all.filter(slot => slot.time >= timeFrom.value);
    const periods = [...new Set(shown.map(slot => slot.type))];

    slotList.innerHTML = periods.map(period => `
      <div class="slot-group">
        <h3>${period}</h3>
        <div class="slot-grid">
          ${shown.filter(slot => slot.type === period).map(slot => `
            <button type="button" class="slot ${slot.id === selectedId ? 'selected' : ''}" data-slot="${slot.id}"
                    aria-pressed="${slot.id === selectedId}" ${slot.open ? '' : 'disabled'}>
              <strong>${slot.time}</strong>
              <span>${slot.passed ? 'Passed' : slot.left ? `${slot.left} left` : 'Full'}</span>
            </button>`).join('')}
        </div>
      </div>`).join('');

    renderSummary();
  }

  function renderSummary() {
    const slot = slots.find(entry => entry.id === selectedId);
    const sum = quote();

    $('#selectedSlotText').textContent = slot
      ? `${formatDate(dateInput.value)} at ${slot.time} (${slot.type})`
      : 'No time selected yet.';
    $('#calculationBox').innerHTML = `
      <div class="line"><span>Deposit (${guests.value} × RM1)</span><strong>${money(sum.deposit)}</strong></div>
      <div class="line"><span>${esc(seating.value)}</span><strong>Free</strong></div>
      <div class="line"><span>Student discount ${sum.discount ? '(10%)' : ''}</span><strong>−${money(sum.discount)}</strong></div>
      <div class="line"><span>Service fee 3%</span><strong>${money(sum.serviceFee)}</strong></div>`;
    $('#calcTotal').textContent = money(sum.total);
  }

  function showResult(booking) {
    result.classList.remove('hidden');
    result.innerHTML = `
      <h2>Your booking is in!</h2>
      <p class="muted">Keep your Booking ID to search, update or cancel it later.</p>
      ${detailGrid([
        ['Booking ID', booking.id], ['Name', booking.customerName], ['Date', formatDate(booking.date)],
        ['Time', booking.time], ['Guests', booking.guests], ['Total', money(booking.total)]
      ])}
      <div class="btn-row">
        <a class="btn btn-primary" href="${paymentUrl('booking', booking.id)}">Pay deposit</a>
        <a class="btn btn-outline" href="${esc(bookingEmailHref(booking))}">Prepare email</a>
        <a class="btn btn-soft" href="my-bookings.html">Manage booking</a>
      </div>`;
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  slotList.addEventListener('click', event => {
    const button = event.target.closest('[data-slot]');
    if (!button) return;
    selectedId = button.dataset.slot;
    renderSlots();
  });

  [dateInput, guests, timeFrom].forEach(field => field.addEventListener('change', () => {
    if (!dateInput.value || dateInput.value < localISO()) dateInput.value = localISO();
    renderSlots();
  }));
  seating.addEventListener('change', renderSummary);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const date = dateInput.value;
    const name = $('#customerName').value.trim();
    const phone = $('#customerPhone').value.trim();
    const email = $('#customerEmail').value.trim();
    const slot = slots.find(entry => entry.id === selectedId);

    if (!slot) return toast('Please choose a time slot first.', 'error');
    if (!name || !phone || !email) return toast('Please fill in your name, phone and email.', 'error');
    if (!isValidPhone(phone)) return toast('Enter a Malaysian mobile number, for example 0123456789.', 'error');
    if (!isValidEmail(email)) return toast('Please enter a valid email address.', 'error');
    if (discount.wanted() && !discount.studentId()) return toast('Enter your Student ID to get the discount.', 'error');

    const sum = quote();
    const confirmed = await openModal({
      title: 'Confirm your booking',
      body: detailGrid([
        ['Name', name], ['Date', formatDate(date)], ['Time', slot.time], ['Guests', guests.value],
        ['Seating', seating.value], ['Total', money(sum.total)]
      ]),
      confirmText: 'Confirm booking'
    });
    if (!confirmed) return;

    // Check again, the slot may have filled up or passed while the popup was open.
    const latest = (await availability(date)).find(entry => entry.id === slot.id);
    if (!latest.open) {
      await renderSlots();
      return toast('Sorry, that time is no longer available. Please choose another.', 'error');
    }

    const now = new Date().toISOString();
    const booking = await DB.insert('bookings', {
      id: await DB.newId('bookings', 'HR'),
      customerName: name,
      phone,
      email,
      date,
      slotId: slot.id,
      time: slot.time,
      slotType: slot.type,
      guests: Number(guests.value),
      tableType: seating.value,
      ...sum,
      studentDiscountApplied: sum.discount > 0,
      studentId: discount.studentId(),
      ...ownerFields(),
      specialRequest: $('#specialRequest').value.trim(),
      status: 'Pending',
      paymentStatus: 'Unpaid',
      createdAt: now,
      updatedAt: now
    });

    form.reset();
    selectedId = null;
    prefill({ name: '#customerName', phone: '#customerPhone', email: '#customerEmail' });
    discount.apply();
    await renderSlots();
    showResult(booking);
  });

  (async () => {
    slots = await DB.list('slots');
    timeFrom.innerHTML = slots.map(slot => `<option value="${slot.time}">${slot.time}</option>`).join('');

    // Once today's last slot has passed, start on tomorrow instead.
    const start = new Date();
    if (slots.every(slot => slot.time <= nowTime())) start.setDate(start.getDate() + 1);
    dateInput.min = localISO();
    dateInput.value = localISO(start);

    prefill({ name: '#customerName', phone: '#customerPhone', email: '#customerEmail' });
    discount.apply();
    renderSlots();
  })();
})();
