// Login, admin login and register.
(() => {
  function showMessage(element, text, type = '') {
    element.textContent = text;
    element.className = `form-message ${type}`;
  }

  function signIn(user) {
    Session.set({
      role: 'user',
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      studentId: user.studentId || ''
    });
    renderLayout();
  }

  const loginForm = $('#loginForm');
  loginForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const message = $('#loginMessage');
    const identifier = $('#loginUsername').value.trim().toLowerCase();
    const hash = await sha256($('#loginPassword').value);

    if (identifier === ADMIN_EMAIL && hash === ADMIN_HASH) {
      Session.set({ role: 'admin', id: 'admin', name: 'Admin', email: ADMIN_EMAIL });
      renderLayout();
      showMessage(message, 'Welcome, admin. Opening the dashboard...', 'success');
      setTimeout(() => { location.href = 'admin.html'; }, 500);
      return;
    }

    const user = (await DB.list('users')).find(entry =>
      String(entry.email || '').toLowerCase() === identifier || cleanPhone(entry.phone) === cleanPhone(identifier));

    if (user && user.passwordHash === hash) {
      signIn(user);
      showMessage(message, 'Logged in. Taking you to the website...', 'success');
      setTimeout(() => { location.href = 'home.html'; }, 500);
      return;
    }

    showMessage(message, 'Wrong account or password. New here? Register first.', 'error');
  });

  const registerForm = $('#registerForm');
  registerForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const message = $('#registerMessage');
    const name = $('#registerName').value.trim();
    const email = $('#registerEmail').value.trim().toLowerCase();
    const phone = $('#registerPhone').value.trim();
    const password = $('#registerPassword').value;

    let problem = '';
    if (!name || !email || !phone) problem = 'Please complete all required fields.';
    else if (!isValidEmail(email)) problem = 'Please enter a valid email address.';
    else if (!isValidPhone(phone)) problem = 'Enter a Malaysian mobile number, for example 0123456789.';
    else if (password.length < 6) problem = 'Password must be at least 6 characters.';
    else if (password !== $('#registerConfirmPassword').value) problem = 'Passwords do not match.';
    if (problem) return showMessage(message, problem, 'error');

    const users = await DB.list('users');
    const taken = users.some(user =>
      String(user.email || '').toLowerCase() === email || cleanPhone(user.phone) === cleanPhone(phone));
    if (taken || email === ADMIN_EMAIL) {
      return showMessage(message, 'That email or phone number is already registered. Please log in.', 'error');
    }

    const now = new Date().toISOString();
    const user = await DB.insert('users', {
      id: await DB.newId('users', 'USR'),
      role: 'user',
      name,
      email,
      phone,
      studentId: $('#registerStudentId').value.trim(),
      passwordHash: await sha256(password),
      createdAt: now,
      updatedAt: now
    });

    signIn(user);
    showMessage(message, 'Account created. Taking you to the website...', 'success');
    setTimeout(() => { location.href = 'home.html'; }, 700);
  });
})();
