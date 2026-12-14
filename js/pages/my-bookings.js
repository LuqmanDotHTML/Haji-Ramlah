// My Bookings page: search, edit, pay, email, print and cancel.
(() => {
  const list = $('#customerBookingList');
  const search = $('#bookingSearch');

  function card(booking) {
    const active = !['Cancelled', 'Completed'].includes(booking.status);
    const id = esc(booking.id);

    return `
      <article class="card booking-card" data-id="${id}">
        <div class="card-head">
          <div>
            <h3>${esc(formatDate(booking.date))} at ${esc(booking.time)}</h3>
            <p class="hint">${id} · ${esc(booking.customerName)} · ${esc(booking.phone)}</p>
          </div>
          <div class="badges">${badge(booking.status)} ${badge(booking.paymentStatus || 'Unpaid')}</div>
        </div>
        ${detailGrid([
          ['Guests', booking.guests], ['Seating', booking.tableType], ['Meal', booking.slotType],
          ['Total', money(booking.total)], ['Student discount', booking.studentDiscountApplied ? 'Yes' : 'No']
        ])}
        <p class="muted"><strong>Request:</strong> ${esc(booking.specialRequest || 'None')}</p>
        <div class="btn-row">
          ${active && !isPaid(booking.paymentStatus) ? `<a class="btn btn-primary btn-sm" href="${paymentUrl('booking', booking.id)}">${amountReceived(booking) ? `Pay balance ${money(amountDue(booking))}` : 'Pay deposit'}</a>` : ''}
          ${active ? '<button class="btn btn-soft btn-sm" type="button" data-action="edit">Edit</button>' : ''}
          <a class="btn btn-outline btn-sm" href="${esc(bookingEmailHref(booking))}">Email</a>
          <button class="btn btn-outline btn-sm" type="button" data-action="print">Print / PDF</button>
          ${active ? '<button class="btn btn-danger btn-sm" type="button" data-action="cancel">Cancel booking</button>' : ''}
        </div>
      </article>`;
  }

  async function render() {
    const term = search.value.trim().toLowerCase();
    const bookings = (await DB.list('bookings'))
      .filter(isMine)
      .filter(b => `${b.id} ${b.phone} ${b.customerName}`.toLowerCase().includes(term))
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    const emptyText = term
      ? 'No bookings match your search.'
      : Session.current()
        ? 'You have no bookings yet.'
        : 'No bookings for this guest yet. Make a booking, or log in to see your account bookings.';

    list.innerHTML = bookings.map(card).join('') ||
      `<div class="empty"><p>${emptyText}</p><a class="btn btn-primary btn-sm" href="booking.html">Book a table</a></div>`;
  }

  async function edit(booking) {
    const values = await openModal({
      title: `Edit ${booking.id}`,
      body: `
        <div class="form-grid one">
          <label class="field">Guests
            <select class="input" name="guests">
              ${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option ${n === Number(booking.guests) ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
          </label>
          <label class="field">Special request
            <textarea class="input" name="specialRequest">${esc(booking.specialRequest)}</textarea>
          </label>
        </div>`,
      confirmText: 'Save changes'
    });
    if (!values) return;

    const guests = Number(values.guests);
    const changes = { specialRequest: values.specialRequest.trim() };
    // A new guest count changes the price and needs the restaurant to confirm again.
    if (guests !== Number(booking.guests)) {
      Object.assign(changes, Pricing.booking(guests, booking.studentDiscountApplied), { guests, status: 'Pending' });
      // Keep track of what was already paid, so only the extra becomes due.
      const received = amountReceived(booking);
      if (received) {
        Object.assign(changes, { amountPaid: received, paymentStatus: changes.total > received ? 'Unpaid' : 'Paid (Demo)' });
      }
    }
    await DB.update('bookings', booking.id, changes);
    toast('Booking updated.');
    render();
  }

  async function cancel(booking) {
    const confirmed = await openModal({
      title: 'Cancel this booking?',
      message: `${booking.id} on ${formatDate(booking.date)} at ${booking.time} will be cancelled.`,
      confirmText: 'Yes, cancel it',
      danger: true
    });
    if (!confirmed) return;
    await DB.update('bookings', booking.id, { status: 'Cancelled' });
    toast('Booking cancelled.');
    render();
  }

  function print(cardElement) {
    document.body.classList.add('print-one');
    cardElement.classList.add('print-target');
    window.addEventListener('afterprint', () => {
      document.body.classList.remove('print-one');
      cardElement.classList.remove('print-target');
    }, { once: true });
    window.print();
  }

  list.addEventListener('click', async event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const cardElement = button.closest('.booking-card');
    const booking = await DB.get('bookings', cardElement.dataset.id);
    if (!booking || !isMine(booking)) return toast('That booking is not on this account.', 'error');

    if (button.dataset.action === 'edit') edit(booking);
    if (button.dataset.action === 'cancel') cancel(booking);
    if (button.dataset.action === 'print') print(cardElement);
  });

  search.addEventListener('input', render);
  $('#resetBookingsSearch').addEventListener('click', () => { search.value = ''; render(); });
  render();
})();
