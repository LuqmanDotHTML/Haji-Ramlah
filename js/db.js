/*
 * Makeshift database for the prototype.
 *
 * Everything is saved in the browser's localStorage. The pages only ever talk
 * to the DB object below, and every method returns a Promise, so the real
 * database can be plugged in later by rewriting this one file.
 *
 * Tables: menu, slots, bookings, orders, users. Every row has a unique "id".
 */
const DB = (() => {
  // Same storage names as the first version, so old test data still shows up.
  const KEYS = {
    menu: 'hr_menu_items_bistro_v2',
    slots: 'hr_time_slots_7am_8pm_v1',
    bookings: 'hr_bookings_v3',
    orders: 'hr_online_orders_v1',
    users: 'hr_users_v1'
  };

  const dish = (number, name, category, price, emoji, desc) =>
    ({ id: `M${String(number).padStart(3, '0')}`, name, category, price, emoji, desc });

  const MENU = [
    dish(1, 'Roti Canai', 'Roti', 1.80, '🫓', 'Classic mamak-style roti canai served with dhal and curry.'),
    dish(2, 'Roti Telur', 'Roti', 2.80, '🍳', 'Crispy roti with egg, served hot with curry gravy.'),
    dish(3, 'Roti Cheese', 'Roti', 3.50, '🧀', 'Soft roti with melted cheese for a simple bistro snack.'),
    dish(4, 'Roti Boom', 'Roti', 3.20, '🍯', 'Sweet buttery roti with condensed milk and sugar.'),
    dish(5, 'Tosai Garing', 'Roti', 2.50, '🥞', 'Crispy tosai served with chutney, dhal and curry.'),
    dish(6, 'Nasi Lemak Biasa', 'Rice', 3.50, '🍚', 'Simple nasi lemak with sambal, egg, anchovies and cucumber.'),
    dish(7, 'Nasi Lemak Ayam Goreng', 'Rice', 7.50, '🍗', 'Nasi lemak served with crispy fried chicken and sambal.'),
    dish(8, 'Nasi Goreng Kampung', 'Rice', 6.50, '🍛', 'Local fried rice with anchovies, vegetables and spicy kampung taste.'),
    dish(9, 'Nasi Goreng USA', 'Rice', 8.00, '🥘', 'Fried rice with egg, meat gravy and vegetables.'),
    dish(10, 'Set Nasi Kandar Ayam', 'Set Meal', 8.90, '🍛', 'Rice with fried chicken, curry mix and vegetables.'),
    dish(11, 'Set Nasi Kandar Sotong', 'Set Meal', 10.50, '🦑', 'Mamak-style rice set with sotong curry and mixed gravy.'),
    dish(12, 'Maggi Goreng Mamak', 'Noodles', 5.50, '🍜', 'Fried Maggi with mamak spices, egg and vegetables.'),
    dish(13, 'Mee Goreng Mamak', 'Noodles', 5.80, '🥡', 'Mamak fried mee with sweet-spicy sauce and egg.'),
    dish(14, 'Kuey Teow Goreng', 'Noodles', 6.00, '🍝', 'Fried kuey teow with egg, vegetables and mamak sauce.'),
    dish(15, 'Bihun Goreng', 'Noodles', 5.50, '🥢', 'Light fried bihun with vegetables and egg.'),
    dish(16, 'Tomyam Campur', 'Soup', 8.50, '🍲', 'Spicy tomyam soup with mixed chicken, seafood and vegetables.'),
    dish(17, 'Sup Ayam', 'Soup', 6.50, '🥣', 'Warm chicken soup with herbs, suitable for dinner.'),
    dish(18, 'Chicken Chop', 'Western', 9.90, '🍖', 'Bistro-style chicken chop with fries and black pepper sauce.'),
    dish(19, 'Fish & Chips', 'Western', 9.50, '🐟', 'Crispy fish fillet with fries and tartar-style sauce.'),
    dish(20, 'Crispy Chicken Burger', 'Western', 6.90, '🍔', 'Simple crispy chicken burger with sauce and vegetables.'),
    dish(21, 'French Fries', 'Snacks', 3.50, '🍟', 'Hot fries suitable for sharing.'),
    dish(22, 'Chicken Nuggets', 'Snacks', 4.50, '🍗', 'Crispy nuggets served with sauce.'),
    dish(23, 'Pisang Goreng', 'Snacks', 2.50, '🍌', 'Light snack plate suitable for tea time.'),
    dish(24, 'Roti John Mini', 'Snacks', 5.90, '🥖', 'Mini roti john with egg, minced filling and sauce.'),
    dish(25, 'ABC Special', 'Dessert', 4.50, '🍧', 'Shaved ice dessert with syrup, milk and toppings.'),
    dish(26, 'Cendol', 'Dessert', 3.80, '🥥', 'Classic cendol with coconut milk and gula melaka.'),
    dish(27, 'Teh Ais', 'Drinks', 2.30, '🧋', 'Classic iced milk tea, mamak style.'),
    dish(28, 'Milo Ais', 'Drinks', 3.20, '🥤', 'Cold Milo drink, rich and sweet.'),
    dish(29, 'Nescafe Ais', 'Drinks', 3.00, '☕', 'Iced Nescafe drink with milk.'),
    dish(30, 'Sirap Limau', 'Drinks', 2.00, '🍹', 'Refreshing rose syrup with lime.'),
    dish(31, 'Limau Ais', 'Drinks', 1.80, '🍋', 'Cold lime drink, simple and refreshing.')
  ];

  // Half-hour slots from 07:00 to 20:00. Lunch and dinner peaks have one extra table.
  const SLOTS = Array.from({ length: 27 }, (_, index) => {
    const minutes = 7 * 60 + index * 30;
    const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
    const type = time < '11:00' ? 'Breakfast' : time < '15:00' ? 'Lunch' : time < '18:00' ? 'Tea Time' : 'Dinner';
    const peak = (time >= '12:00' && time <= '13:30') || (time >= '18:00' && time <= '19:30');
    return { id: `S${String(index + 1).padStart(3, '0')}`, time, type, capacity: peak ? 6 : 5 };
  });

  const SEED = { menu: MENU, slots: SLOTS, bookings: [], orders: [], users: [] };

  function read(table) {
    try {
      const rows = JSON.parse(localStorage.getItem(KEYS[table]));
      if (Array.isArray(rows)) return rows;
    } catch (error) {
      console.warn(`Could not read the "${table}" table, using the default data.`, error);
    }
    return SEED[table].map(row => ({ ...row }));
  }

  function write(table, rows) {
    localStorage.setItem(KEYS[table], JSON.stringify(rows));
  }

  return {
    async list(table) {
      return read(table);
    },

    async get(table, id) {
      return read(table).find(row => row.id === id) || null;
    },

    async insert(table, record, { first = false } = {}) {
      const rows = read(table);
      if (first) rows.unshift(record);
      else rows.push(record);
      write(table, rows);
      return record;
    },

    async update(table, id, changes) {
      const rows = read(table);
      const index = rows.findIndex(row => row.id === id);
      if (index < 0) return null;
      rows[index] = { ...rows[index], ...changes, updatedAt: new Date().toISOString() };
      write(table, rows);
      return rows[index];
    },

    async remove(table, id) {
      write(table, read(table).filter(row => row.id !== id));
    },

    async newId(table, prefix) {
      const used = new Set(read(table).map(row => row.id));
      let id;
      do {
        id = `${prefix}-${String(Math.floor(Math.random() * 1e6)).padStart(6, '0')}`;
      } while (used.has(id));
      return id;
    }
  };
})();
