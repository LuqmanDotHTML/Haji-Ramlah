// Admin dashboard: totals, graphs, bookings, orders, CSV and receipts.
(() => {
  if (!Session.isAdmin()) {
    location.replace('admin-login.html');
    return;
  }

  const bookingTable = $('#adminBookingTable');
  const orderTable = $('#adminOrderTable');
  const search = $('#adminSearch');
  const filter = $('#adminStatusFilter');

  filter.insertAdjacentHTML('beforeend', BOOKING_STATUSES.map(name => `<option>${name}</option>`).join(''));

  const newestFirst = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt));
  // Revenue is the money actually received, leaving out cancelled records.
  const sumReceived = rows => rows.reduce((sum, row) => sum + amountReceived(row), 0);
  const paidRows = rows => rows.filter(row => row.status !== 'Cancelled' && amountReceived(row) > 0);
  const statusOptions = (statuses, current) =>
    statuses.map(name => `<option ${name === current ? 'selected' : ''}>${name}</option>`).join('');

  function chartTable(headings, rows) {
    return `
      <details class="chart-table">
        <summary>View as table</summary>
        <table>
          <tr>${headings.map(text => `<th>${text}</th>`).join('')}</tr>
          ${rows.map(row => `<tr>${row.map(text => `<td>${text}</td>`).join('')}</tr>`).join('')}
        </table>
      </details>`;
  }

  function drawStatusChart(bookings) {
    const counts = BOOKING_STATUSES.map(status => [status, bookings.filter(b => b.status === status).length]);
    const max = Math.max(1, ...counts.map(([, value]) => value));

    $('#statusChart').innerHTML = `
      <div class="hbars">
        ${counts.map(([status, value]) => `
          <div class="hbar" tabindex="0" data-tip="${status}: ${value} booking${value === 1 ? '' : 's'}">
            <span>${status}</span>
            <div class="hbar-track">
              <div class="hbar-fill" style="width: ${(value / max) * 85}%"></div>
              <strong>${value}</strong>
            </div>
          </div>`).join('')}
      </div>
      ${chartTable(['Status', 'Bookings'], counts)}`;
  }

  function drawRevenueChart(records) {
    const today = localISO();
    const monday = new Date();
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      const iso = localISO(date);
      // Counted on the day it was paid.
      const revenue = sumReceived(records.filter(r => localISO(new Date(r.paidAt || r.createdAt)) === iso));
      return { iso, label: date.toLocaleDateString('en-GB', { weekday: 'short' }), revenue };
    });

    const max = Math.max(...days.map(day => day.revenue));
    const weekTotal = days.reduce((sum, day) => sum + day.revenue, 0);
    $('#weekTotal').textContent = weekTotal
      ? `${money(weekTotal)} from paid bookings and orders, Monday to Sunday.`
      : 'No paid revenue recorded yet this week.';

    $('#revenueChart').innerHTML = `
      <div class="cols">
        ${days.map(day => `
          <div class="col" tabindex="0" data-tip="${day.label}: ${money(day.revenue)}">
            ${day.revenue && (day.revenue === max || day.iso === today) ? `<span class="col-value">${money(day.revenue)}</span>` : ''}
            <div class="col-fill" style="height: ${max ? (day.revenue / max) * 80 : 0}%"></div>
          </div>`).join('')}
      </div>
      <div class="col-labels">
        ${days.map(day => `<span class="${day.iso === today ? 'today' : ''}">${day.label}</span>`).join('')}
      </div>
      ${chartTable(['Day', 'Revenue'], days.map(day => [day.label, money(day.revenue)]))}`;
  }

  function renderStats(bookings, orders) {
    const bookingRevenue = sumReceived(paidRows(bookings));
    const orderRevenue = sumReceived(paidRows(orders));
    $('#statTotal').textContent = bookings.length;
    $('#statPending').textContent = bookings.filter(b => b.status === 'Pending').length;
    $('#statConfirmed').textContent = bookings.filter(b => b.status === 'Confirmed').length;
    $('#statOrders').textContent = orders.length;
    $('#statBookingRevenue').textContent = money(bookingRevenue);
    $('#statOrderRevenue').textContent = money(orderRevenue);
    $('#statRevenue').textContent = money(bookingRevenue + orderRevenue);
  }

  function paymentCell(record) {
    const partPaid = !isPaid(record.paymentStatus) && amountReceived(record) > 0;
    return `${badge(record.paymentStatus || 'Unpaid')}${partPaid ? `<small>${money(amountReceived(record))} already paid</small>` : ''}`;
  }

  function rowActions(record, first) {
    const canPay = !isPaid(record.paymentStatus) && record.status !== 'Cancelled';
    return `
      <div class="btn-row">
        ${first}
        ${canPay ? '<button class="btn btn-soft btn-sm" type="button" data-action="paid">Mark paid</button>' : ''}
        <button class="btn btn-danger btn-sm" type="button" data-action="delete">Delete</button>
      </div>`;
  }

  function renderBookings(bookings) {
    const term = search.value.trim().toLowerCase();
    const shown = bookings
      .filter(b => filter.value === 'all' || b.status === filter.value)
      .filter(b => `${b.id} ${b.customerName} ${b.phone} ${b.email} ${b.status}`.toLowerCase().includes(term))
      .sort(newestFirst);

    bookingTable.innerHTML = shown.map(b => `
      <tr data-id="${esc(b.id)}">
        <td><strong>${esc(b.id)}</strong></td>
        <td>${esc(b.customerName)}<small>${esc(b.phone)}</small></td>
        <td>${esc(formatDate(b.date))}<small>${esc(b.time)} · ${esc(b.slotType)}</small></td>
        <td>${esc(b.guests)}</td>
        <td>${money(b.total)}<br>${paymentCell(b)}</td>
        <td><select class="input" data-status aria-label="Status of ${esc(b.id)}">${statusOptions(BOOKING_STATUSES, b.status)}</select></td>
        <td>${rowActions(b, `<a class="btn btn-outline btn-sm" href="${esc(bookingEmailHref(b))}">Email</a>`)}</td>
      </tr>`).join('') || '<tr><td colspan="7" class="muted">No bookings found.</td></tr>';
  }

  function renderOrders(orders) {
    orderTable.innerHTML = [...orders].sort(newestFirst).map(order => `
      <tr data-id="${esc(order.id)}">
        <td><strong>${esc(order.id)}</strong></td>
        <td>${esc(order.customerName)}<small>${esc(order.phone)}</small></td>
        <td>${order.items.map(item => `${esc(item.qty)}× ${esc(item.name)}`).join('<br>')}</td>
        <td>${esc(order.orderMethod)}${order.notes ? `<small>${esc(order.notes)}</small>` : ''}</td>
        <td>${money(order.total)}<br>${paymentCell(order)}</td>
        <td><select class="input" data-status aria-label="Status of ${esc(order.id)}">${statusOptions(ORDER_STATUSES, order.status)}</select></td>
        <td>${rowActions(order, '<button class="btn btn-outline btn-sm" type="button" data-action="receipt">Receipt</button>')}</td>
      </tr>`).join('') || '<tr><td colspan="7" class="muted">No online food orders yet.</td></tr>';
  }

  async function render() {
    const [bookings, orders] = await Promise.all([DB.list('bookings'), DB.list('orders')]);
    renderStats(bookings, orders);
    drawStatusChart(bookings);
    drawRevenueChart([...paidRows(bookings), ...paidRows(orders)]);
    renderBookings(bookings);
    renderOrders(orders);
  }

  function printReceipt(order) {
    const receipt = window.open('', '_blank', 'width=720,height=850');
    if (!receipt) return toast('Please allow pop-ups to print the receipt.', 'error');

    const line = (label, value) => `<tr><td>${label}</td><td style="text-align:right">${value}</td></tr>`;
    receipt.document.write(`<!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <title>Receipt ${esc(order.id)}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 32px; color: #2e3a35; }
          h1 { margin: 0; font-family: Georgia, serif; color: #2b638f; }
          table { width: 100%; border-collapse: collapse; margin: 18px 0; }
          td { padding: 8px 0; border-bottom: 1px solid #ebe5da; }
          .total td { font-size: 1.2rem; font-weight: 700; border: 0; }
          button { padding: 8px 16px; border: 0; border-radius: 8px; background: #a9d5f6; color: #1c3a55; cursor: pointer; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <h1>Haji Ramlah</h1>
        <p>Online food order receipt</p>
        <table>
          ${line('Order ID', esc(order.id))}
          ${line('Customer', esc(order.customerName))}
          ${line('Phone', esc(order.phone))}
          ${line('Method', esc(order.orderMethod))}
          ${line('Payment', esc(order.paymentStatus))}
          ${line('Status', esc(order.status))}
          ${line('Date', new Date(order.createdAt).toLocaleString('en-GB'))}
        </table>
        <table>
          ${order.items.map(item => line(`${esc(item.qty)} × ${esc(item.name)}`, money(item.lineTotal))).join('')}
        </table>
        <table>
          ${line('Subtotal', money(order.subtotal))}
          ${line('Student discount', `−${money(order.discount)}`)}
          ${line('Service fee', money(order.serviceFee))}
          ${line('Delivery fee', money(order.deliveryFee))}
          <tr class="total"><td>Total</td><td style="text-align:right">${money(order.total)}</td></tr>
        </table>
        <button onclick="window.print()">Print receipt</button>
      </body>
      </html>`);
    receipt.document.close();
    receipt.focus();
  }

  /** Handles the status dropdown and buttons of one table. */
  function watch(body, table, noun) {
    body.addEventListener('change', async event => {
      if (!event.target.matches('[data-status]')) return;
      const id = event.target.closest('tr').dataset.id;
      await DB.update(table, id, { status: event.target.value });
      toast(`${id} is now ${event.target.value}.`);
      render();
    });

    body.addEventListener('click', async event => {
      const button = event.target.closest('[data-action]');
      if (!button) return;
      const record = await DB.get(table, button.closest('tr').dataset.id);
      if (!record) return render();

      if (button.dataset.action === 'receipt') return printReceipt(record);

      if (button.dataset.action === 'paid') {
        await markPaid(table, record, record.paymentMethod || 'Cash at Counter');
        toast(`${record.id} marked as paid.`);
        return render();
      }

      const confirmed = await openModal({
        title: `Delete this ${noun}?`,
        message: `${record.id} for ${record.customerName} will be removed for good.`,
        confirmText: 'Delete',
        danger: true
      });
      if (!confirmed) return;
      await DB.remove(table, record.id);
      toast(`${record.id} deleted.`);
      render();
    });
  }

  async function exportCsv() {
    const bookings = await DB.list('bookings');
    const headers = ['Booking ID', 'Customer', 'Phone', 'Email', 'Date', 'Time', 'Slot Type', 'Guests', 'Seating Preference', 'Total', 'Payment', 'Status'];
    const rows = bookings.map(b => [b.id, b.customerName, b.phone, b.email, b.date, b.time, b.slotType, b.guests, b.tableType, Number(b.total).toFixed(2), b.paymentStatus || 'Unpaid', b.status]);
    const cell = value => {
      let text = String(value ?? '');
      if (/^[=+\-@]/.test(text)) text = `'${text}`; // Stops spreadsheets running typed text as a formula.
      return `"${text.replaceAll('"', '""')}"`;
    };
    const csv = [headers, ...rows].map(row => row.map(cell).join(',')).join('\r\n');

    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }));
    link.download = 'haji-ramlah-bookings.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  watch(bookingTable, 'bookings', 'booking');
  watch(orderTable, 'orders', 'order');
  search.addEventListener('input', render);
  filter.addEventListener('change', render);
  $('#exportCsvBtn').addEventListener('click', exportCsv);
  $('#printReportBtn').addEventListener('click', () => window.print());
  render();
})();
