// Demo payment page for bookings and orders. No real money is involved.
(async () => {
  const panel = $('#paymentPanel');
  const params = new URLSearchParams(location.search);
  const type = params.get('type');
  const table = { booking: 'bookings', order: 'orders' }[type];
  const record = table ? await DB.get(table, params.get('id')) : null;
  const backLink = type === 'order' ? 'order.html' : 'my-bookings.html';

  if (!record || !isMine(record)) {
    panel.innerHTML = `
      <h2>We could not find this payment</h2>
      <p class="muted">Go back to your booking or order and try again.</p>
      <div class="btn-row">
        <a class="btn btn-primary" href="home.html">Back to home</a>
        <a class="btn btn-outline" href="my-bookings.html">My bookings</a>
      </div>`;
    return;
  }

  function summary(current) {
    const count = type === 'order' ? current.items.reduce((sum, item) => sum + Number(item.qty), 0) : current.guests;
    const rows = [
      ['Reference', current.id],
      ['Name', current.customerName],
      [type === 'order' ? 'Items' : 'Guests', count],
      ['Payment status', current.paymentStatus || 'Unpaid'],
      [isPaid(current.paymentStatus) ? 'Total paid' : 'Total', money(current.total)]
    ];
    if (!isPaid(current.paymentStatus) && amountReceived(current)) {
      rows.push(['Already paid', money(amountReceived(current))], ['Balance due', money(amountDue(current))]);
    }
    return detailGrid(rows);
  }

  function showDone(current, title, text) {
    panel.innerHTML = `
      <h2>${esc(title)}</h2>
      <p class="note">${esc(text)}</p>
      ${summary(current)}
      <div class="btn-row">
        <a class="btn btn-primary" href="${backLink}">Continue</a>
        <button class="btn btn-outline" type="button" onclick="window.print()">Print receipt</button>
        <a class="btn btn-soft" href="home.html">Back to home</a>
      </div>`;
  }

  if (record.status === 'Cancelled') {
    panel.innerHTML = `
      <h2>This ${type} was cancelled</h2>
      <p class="muted">There is nothing to pay for ${esc(record.id)}.</p>
      <a class="btn btn-primary" href="${backLink}">Go back</a>`;
    return;
  }

  if (isPaid(record.paymentStatus)) {
    const paidOn = record.paidAt ? ` on ${new Date(record.paidAt).toLocaleString('en-GB')}` : '';
    return showDone(record, 'Payment already completed', `Paid with ${record.paymentMethod || 'demo payment'}${paidOn}.`);
  }

  panel.innerHTML = `
    <h2>${type === 'order' ? 'Online food order' : 'Table booking deposit'}</h2>
    ${summary(record)}
    <form id="paymentForm">
      <div class="form-grid">
        <label class="field full">Payment method
          <select class="input" id="paymentMethod">
            <option>FPX Online Banking</option>
            <option>Touch 'n Go eWallet</option>
            <option>Debit / Credit Card</option>
            <option>Cash at Counter</option>
          </select>
        </label>
        <label class="field">Payer name<input class="input" type="text" value="${esc(record.customerName)}" required></label>
        <label class="field">Phone number<input class="input" type="tel" value="${esc(record.phone)}" required></label>
        <div class="note warm full">This is a demo payment. No real money is charged.</div>
      </div>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit">Pay ${money(amountDue(record))}</button>
        <a class="btn btn-outline" href="${backLink}">Cancel</a>
      </div>
    </form>`;

  const method = $('#paymentMethod');
  const button = $('#paymentForm button[type="submit"]');

  method.addEventListener('change', () => {
    button.textContent = method.value === 'Cash at Counter' ? 'Pay at counter' : `Pay ${money(amountDue(record))}`;
  });

  $('#paymentForm').addEventListener('submit', async event => {
    event.preventDefault();
    button.disabled = true;

    if (method.value === 'Cash at Counter') {
      const changes = { paymentStatus: 'Pay at Counter', paymentMethod: method.value };
      if (record.status === 'Pending Payment') changes.status = 'Pending';
      const updated = await DB.update(table, record.id, changes);
      return showDone(updated, 'Saved, pay at the counter', `Please pay ${money(amountDue(updated))} when you arrive.`);
    }

    const updated = await markPaid(table, record, method.value);
    showDone(updated, 'Payment successful', `Your ${type} is now marked as Paid (Demo).`);
  });
})();
