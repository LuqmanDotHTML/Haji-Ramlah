// Menu page: browse, search and (admin only) add dishes.
(() => {
  const list = $('#menuList');
  const search = $('#menuSearch');
  const form = $('#addMenuForm');
  let category = 'All';

  async function render() {
    const items = await DB.list('menu');
    renderCategoryChips($('#menuCategories'), items, category, picked => { category = picked; render(); });

    const shown = filterDishes(items, search.value, category);
    list.innerHTML = shown.map(item => dishCard(
      item,
      `<span class="price">${money(item.price)}</span>
       ${item.available === false ? '<span class="badge bad">Preview only</span>' : ''}`,
      item.available === false ? 'unavailable' : ''
    )).join('') || '<div class="empty">No dishes found. Try another search word or category.</div>';
  }

  if (Session.isAdmin()) {
    $('#adminMenuManager').classList.remove('hidden');
    $('#newMenuCategory').insertAdjacentHTML('beforeend', CATEGORIES.map(name => `<option>${name}</option>`).join(''));
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!Session.isAdmin()) return toast('Only an admin can add menu items.', 'error');

    const name = $('#newMenuName').value.trim();
    const categoryValue = $('#newMenuCategory').value;
    const price = Number($('#newMenuPrice').value);
    const desc = $('#newMenuDesc').value.trim();
    if (!name || !categoryValue || !desc || !(price > 0)) {
      return toast('Please fill in the name, category, price and description.', 'error');
    }

    await DB.insert('menu', {
      id: await DB.newId('menu', 'M'),
      name,
      category: categoryValue,
      price,
      emoji: $('#newMenuEmoji').value.trim() || CATEGORY_EMOJI[categoryValue],
      desc,
      available: $('#newMenuAvailable').checked
    }, { first: true });

    form.reset();
    toast(`${name} was added to the menu.`);
    render();
  });

  search.addEventListener('input', render);
  render();
})();
