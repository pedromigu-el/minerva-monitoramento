const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function loadAuth() {
  const elements = new Map();
  const makeElement = () => ({
    value: '', style: {}, textContent: '', dataset: {},
    listeners: {},
    addEventListener(type, callback) { this.listeners[type] = callback; },
    classList: { add() {}, remove() {} }
  });
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeElement());
      return elements.get(id);
    },
    querySelectorAll() { return []; }
  };
  const storage = new Map();
  const localStorage = {
    getItem(key) { return storage.get(key) ?? null; },
    setItem(key, value) { storage.set(key, String(value)); },
    removeItem(key) { storage.delete(key); }
  };
  const window = { location: { href: '' } };
  const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'auth.js'), 'utf8');
  vm.runInNewContext(source, { document, localStorage, window });
  return { document, localStorage, window };
}

test('public registration cannot grant Minerva role and seeds no public admin account', () => {
  const { document, localStorage, window } = loadAuth();
  document.getElementById('reg-name').value = 'Pessoa de Teste';
  document.getElementById('reg-email').value = 'teste@example.com';
  document.getElementById('reg-role').value = 'minerva';
  document.getElementById('reg-company').value = 'comp-2';
  document.getElementById('reg-password').value = 'senha123';
  document.getElementById('reg-confirm').value = 'senha123';

  document.getElementById('register-form').listeners.submit({ preventDefault() {} });

  const users = JSON.parse(localStorage.getItem('minerva_users'));
  const session = JSON.parse(localStorage.getItem('minerva_session'));
  assert.ok(JSON.parse(JSON.stringify(users)).every(user => user.role === 'client'));
  assert.ok(!users.some(user => user.email === 'admin@minerva.com.br'));
  assert.equal(session.role, 'client');
  assert.equal(session.companyId, 'comp-2');
  assert.equal(window.location.href, 'dashboard.html');
});
