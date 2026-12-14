// Home page: opening status and a few dishes from the menu.
(async () => {
  const status = $('#openStatus');

  function updateStatus() {
    const now = new Date();
    const zone = 'Asia/Kuala_Lumpur';
    const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', hourCycle: 'h23' }).format(now));
    const time = new Intl.DateTimeFormat('en-MY', { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true }).format(now);
    const open = hour >= 7; // Open 7AM until midnight.

    status.classList.toggle('is-open', open);
    status.classList.toggle('is-closed', !open);
    $('strong', status).textContent = open ? 'Open until 12AM' : 'Closed, opens at 7AM';
    $('.muted', status).textContent = `Malaysia time ${time}`;
  }

  updateStatus();
  setInterval(updateStatus, 30000);

  const menu = (await DB.list('menu')).filter(item => item.available !== false);
  const featured = ['M007', 'M012', 'M018', 'M027'].map(id => menu.find(item => item.id === id)).filter(Boolean);

  $('#favourites').innerHTML = (featured.length ? featured : menu.slice(0, 4)).map(item => `
    <li>
      <span aria-hidden="true">${esc(item.emoji)}</span>
      <span class="name">${esc(item.name)}<small>${esc(item.category)}</small></span>
      <span class="price">${money(item.price)}</span>
    </li>`).join('');
})();
