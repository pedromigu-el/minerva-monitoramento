const USERS_KEY = 'minerva_users';
const SESSION_KEY = 'minerva_session';

function getUsers() {
  const raw = localStorage.getItem(USERS_KEY);
  if (!raw) {
    const defaultUsers = [
      { name: 'Operador Metalúrgica', email: 'cliente@metalurgica.com.br', password: '123456', role: 'client', companyId: 'comp-1' }
    ];
    localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  try {
    const users = JSON.parse(raw);
    return Array.isArray(users) ? users.filter(user => user && typeof user.email === 'string') : [];
  } catch {
    return [];
  }
}

// Mostrar seletor de empresa quando perfil for Cliente
const regRoleEl = document.getElementById('reg-role');
if (regRoleEl) {
  document.getElementById('reg-company-group').style.display = 'block';
}

// Alternar abas Login / Cadastro
document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.target).classList.add('active');
  });
});

// Login
document.getElementById('login-form').addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');

  const users = getUsers();
  const user = users.find(u => typeof u.email === 'string' && u.email.toLowerCase() === email && u.password === password);

  if (!user) {
    errEl.textContent = 'E-mail ou senha inválidos.';
    errEl.style.display = 'block';
    return;
  }

  localStorage.setItem(SESSION_KEY, JSON.stringify({
    name: typeof user.name === 'string' ? user.name : 'Usuário',
    email: user.email,
    role: user.role === 'client' ? 'client' : 'minerva',
    companyId: user.role === 'client' ? user.companyId || null : null
  }));
  window.location.href = 'dashboard.html';
});

// Cadastro
document.getElementById('register-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const errEl = document.getElementById('register-error');

  if (name.length < 3) {
    errEl.textContent = 'Informe seu nome completo.';
    errEl.style.display = 'block';
    return;
  }
  if (password.length < 6) {
    errEl.textContent = 'A senha deve ter pelo menos 6 caracteres.';
    errEl.style.display = 'block';
    return;
  }
  if (password !== confirm) {
    errEl.textContent = 'As senhas não coincidem.';
    errEl.style.display = 'block';
    return;
  }

  const users = getUsers();
  if (users.some(u => u.email.toLowerCase() === email)) {
    errEl.textContent = 'Este e-mail já está cadastrado.';
    errEl.style.display = 'block';
    return;
  }

  // Public registration must never grant platform-wide Minerva privileges.
  const role = 'client';
  const companyId = document.getElementById('reg-company').value;
  if (!companyId) {
    errEl.textContent = 'Selecione a empresa vinculada.';
    errEl.style.display = 'block';
    return;
  }

  users.push({ name, email, password, role, companyId });
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(SESSION_KEY, JSON.stringify({ name, email, role, companyId }));
  window.location.href = 'dashboard.html';
});
