'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function readProjectFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
    _dump() {
      return Object.fromEntries(store.entries());
    }
  };
}

function createMockElement(tag = 'div', attrs = {}) {
  const classes = new Set((attrs.className || '').split(/\s+/).filter(Boolean));
  const listeners = {};
  const element = {
    tagName: tag.toUpperCase(),
    id: attrs.id || '',
    value: attrs.value !== undefined ? String(attrs.value) : '',
    checked: Boolean(attrs.checked),
    hidden: false,
    textContent: '',
    style: {},
    dataset: { ...(attrs.dataset || {}) },
    children: [],
    options: [],
    className: attrs.className || '',
    classList: {
      add: c => classes.add(c),
      remove: c => classes.delete(c),
      toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
      contains: c => classes.has(c)
    },
    setAttribute(k, v) {
      this[k] = v;
    },
    addEventListener(ev, fn) {
      listeners[ev] = listeners[ev] || [];
      listeners[ev].push(fn);
    },
    dispatch(ev, eventObj = {}) {
      const payload = { preventDefault() {}, target: element, ...eventObj };
      (listeners[ev] || []).forEach(fn => fn(payload));
    },
    click() {
      this.dispatch('click');
    },
    focus() {
      this._focused = true;
    },
    add(opt) {
      this.options.push(opt);
      if (this.options.length === 1 && !this.value) this.value = opt.value;
    },
    append(...nodes) {
      this.children.push(...nodes);
    },
    replaceChildren(...nodes) {
      this.children = [...nodes];
    },
    reset() {
      this.value = '';
    }
  };
  return element;
}

test('1. Autenticação e sessões (login, erro de credenciais e cadastro)', () => {
  const localStorage = createMemoryStorage();
  const ids = {
    'reg-role': createMockElement('select', { value: 'minerva' }),
    'reg-company-group': createMockElement('div'),
    'reg-company': createMockElement('select', { value: 'comp-1' }),
    'login-form': createMockElement('form'),
    'login-email': createMockElement('input', { value: 'admin@minerva.com.br' }),
    'login-password': createMockElement('input', { value: '123456' }),
    'login-error': createMockElement('div'),
    'register-form': createMockElement('form'),
    'reg-name': createMockElement('input'),
    'reg-email': createMockElement('input'),
    'reg-password': createMockElement('input'),
    'reg-confirm': createMockElement('input'),
    'register-error': createMockElement('div')
  };

  const sandbox = {
    localStorage,
    window: { location: { href: '' } },
    document: {
      getElementById: id => ids[id] || null,
      querySelectorAll: () => []
    }
  };

  vm.runInNewContext(readProjectFile('js/auth.js'), sandbox);

  // Login válido como admin demo
  ids['login-form'].dispatch('submit');
  assert.equal(sandbox.window.location.href, 'dashboard.html');
  const session = JSON.parse(localStorage.getItem('minerva_session'));
  assert.equal(session.email, 'admin@minerva.com.br');
  assert.equal(session.role, 'minerva');

  // Login inválido
  sandbox.window.location.href = '';
  ids['login-password'].value = 'senha-errada';
  ids['login-form'].dispatch('submit');
  assert.equal(sandbox.window.location.href, '');
  assert.match(ids['login-error'].textContent, /inválidos/i);

  // Cadastro com senha curta
  ids['reg-name'].value = 'Carlos Silva';
  ids['reg-email'].value = 'carlos@demo.com.br';
  ids['reg-password'].value = '123';
  ids['reg-confirm'].value = '123';
  ids['register-form'].dispatch('submit');
  assert.match(ids['register-error'].textContent, /6 caracteres/i);

  // Cadastro válido como cliente
  ids['reg-role'].value = 'client';
  ids['reg-company'].value = 'comp-2';
  ids['reg-password'].value = '123456';
  ids['reg-confirm'].value = '123456';
  ids['register-form'].dispatch('submit');
  assert.equal(sandbox.window.location.href, 'dashboard.html');
  const newSession = JSON.parse(localStorage.getItem('minerva_session'));
  assert.equal(newSession.role, 'client');
  assert.equal(newSession.companyId, 'comp-2');
});

test('2 & 3. Chaves do localStorage e isolamento RBAC (admin vs client)', () => {
  const sandbox = { window: {} };
  sandbox.window = sandbox;
  vm.runInNewContext(readProjectFile('js/modules/core.js'), sandbox);

  assert.deepEqual({ ...sandbox.MinervaCore.STORAGE_KEYS }, {
    USERS: 'minerva_users',
    SESSION: 'minerva_session',
    COMPANIES: 'minerva_companies_v1',
    TICKETS: 'minerva_tickets_v1',
    ELECTRICAL_JOBS: 'minerva_electrical_jobs_v1'
  });

  // Verifica restrição de perfil client no domain-switcher
  const switcherEl = createMockElement('div', { id: 'domain-switcher' });
  const btnInd = createMockElement('button', { dataset: { domain: 'industrial' } });
  const btnEle = createMockElement('button', { dataset: { domain: 'electrical' } });
  switcherEl.querySelectorAll = () => [btnInd, btnEle];
  const tabMap = createMockElement('button', { dataset: { tab: 'tab-map' } });
  const tabEle = createMockElement('button', { dataset: { tab: 'tab-electrical' } });

  const clientSandbox = {
    window: {},
    isClient: true,
    switchTab: () => {},
    MinervaCore: sandbox.MinervaCore,
    document: {
      body: { dataset: {} },
      getElementById: id => (id === 'domain-switcher' ? switcherEl : null),
      querySelectorAll: () => [tabMap, tabEle],
      addEventListener: () => {}
    }
  };
  clientSandbox.window = clientSandbox;
  vm.runInNewContext(readProjectFile('js/modules/domain-switcher.js'), clientSandbox);

  assert.equal(switcherEl.hidden, true);
  assert.equal(clientSandbox.document.body.dataset.domain, 'industrial');
  assert.equal(tabEle.classList.contains('domain-hidden'), true);
  assert.equal(tabMap.classList.contains('domain-hidden'), false);
});

test('4. Domínios Industrial e Elétrica Minerva (dados, catálogo e Conhecimento Técnico)', () => {
  const localStorage = createMemoryStorage();
  const sandbox = { window: {}, localStorage };
  sandbox.window = sandbox;

  const industrialMeta = vm.runInNewContext(
    readProjectFile('js/data.js') + '\n;({ VEHICLE_SPECS, MINERVA_HQ });',
    sandbox
  );
  vm.runInNewContext(readProjectFile('js/modules/electrical-data.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/modules/electrical-prices.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/modules/minerva-knowledge.js'), sandbox);

  const companies = sandbox.loadCompanies();
  assert.equal(companies.length, 5);
  assert.equal(industrialMeta.VEHICLE_SPECS.model, 'Fiat Strada Endurance Cabine Plus 1.3 MT 2027');
  assert.equal(industrialMeta.MINERVA_HQ.address, 'Rua Niterói, São Caetano do Sul - SP');

  assert.equal(sandbox.MinervaElectricalData.services.length, 6);
  assert.equal(sandbox.MinervaElectricalPrices.categories.length, 8);
  assert.match(sandbox.MinervaElectricalPrices.disclaimer, /referência/i);

  assert.ok(sandbox.MinervaKnowledge.checklists.length >= 3);
  assert.ok(sandbox.MinervaKnowledge.procedures.length >= 2);
  assert.ok(sandbox.MinervaKnowledge.clientExplanations.length >= 3);
});

test('5. Cadastro de clientes, imóveis, quadros (IDR/DPS) e circuitos', () => {
  const localStorage = createMemoryStorage();
  const sandbox = { window: {}, localStorage };
  sandbox.window = sandbox;

  vm.runInNewContext(readProjectFile('js/modules/electrical-assets.js'), sandbox);

  const initial = sandbox.MinervaElectricalAssets.loadAssets();
  assert.equal(initial.length, 1);
  assert.equal(initial[0].panel.hasIdr, true);
  assert.equal(initial[0].panel.hasDps, true);

  const created = sandbox.MinervaElectricalAssets.addAsset({
    client: 'Condomínio Horizonte (Demo)',
    propertyName: 'Bloco C — Portaria',
    propertyType: 'Predial',
    address: 'Rua Exemplo, 500',
    environments: ['Portaria', 'Garagem'],
    panel: {
      name: 'QDC Portaria 12 circuitos',
      mainBreaker: '50A Bipolar',
      hasIdr: true,
      hasDps: true,
      circuits: [{ name: 'Iluminação Garagem', breaker: '16A', idr: true, dps: true }]
    },
    automation: { enabled: true, assistants: ['Alexa'], devices: ['Relé portão social'] }
  });

  assert.equal(sandbox.MinervaElectricalAssets.loadAssets().length, 2);
  assert.equal(created.panel.circuits.length, 1);

  sandbox.MinervaElectricalAssets.removeAsset(created.id);
  assert.equal(sandbox.MinervaElectricalAssets.loadAssets().length, 1);
});

test('6 & 7. Orçamentos (mão de obra + materiais), transições de OS e filtros', () => {
  const localStorage = createMemoryStorage();
  const ids = {
    'nav-electrical': createMockElement('button'),
    'el-service': createMockElement('select'),
    'el-note': createMockElement('p'),
    'el-value': createMockElement('input'),
    'el-client': createMockElement('input'),
    'el-property': createMockElement('input'),
    'el-quantity': createMockElement('input', { value: '2' }),
    'el-materials-value': createMockElement('input', { value: '150.50' }),
    'el-materials-desc': createMockElement('input', { value: 'IDR 40A + DPS 20kA' }),
    'electrical-form': createMockElement('form'),
    'el-records': createMockElement('div'),
    'el-kpi-grid': createMockElement('div'),
    'el-status-filter': createMockElement('select', { value: 'all' }),
    'el-search-records': createMockElement('input', { value: '' }),
    'el-chat-form': createMockElement('form'),
    'el-chat': createMockElement('input'),
    'el-reply': createMockElement('p'),
    'el-marketing': createMockElement('div'),
    'el-knowledge': createMockElement('div'),
    'el-knowledge-search': createMockElement('input'),
    'el-identity': createMockElement('div'),
    'el-assets-list': createMockElement('div')
  };

  function Option(text, value) {
    this.text = text;
    this.value = value;
  }

  const sandbox = {
    window: {},
    localStorage,
    isClient: false,
    Option,
    document: {
      getElementById: id => ids[id] || null,
      querySelectorAll: () => [],
      createElement: tag => createMockElement(tag)
    }
  };
  sandbox.window = sandbox;

  vm.runInNewContext(readProjectFile('js/modules/core.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/modules/electrical-data.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/modules/electrical-prices.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/modules/minerva-knowledge.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/modules/electrical-assets.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/electrical.js'), sandbox);

  // Nota de referência visível
  assert.match(ids['el-note'].textContent, /referência/i);

  // Submete orçamento com mão de obra + materiais
  ids['el-client'].value = 'João Demo';
  ids['el-property'].value = 'Casa 10';
  ids['el-quantity'].value = '2';
  ids['el-value'].value = '160.00';
  ids['el-materials-value'].value = '150.50';
  ids['el-materials-desc'].value = 'IDR 40A + DPS 20kA';
  ids['electrical-form'].dispatch('submit');

  const saved = JSON.parse(localStorage.getItem('minerva_electrical_jobs_v1'));
  assert.equal(saved.length, 1);
  assert.equal(saved[0].unitCents, 16000);
  assert.equal(saved[0].materialsCents, 15050);
  assert.equal(saved[0].status, 'Orçamento');
  assert.equal(saved[0].history.length, 1);

  // Avança status Orçamento -> OS aberta -> Em execução -> Concluída
  const advanceOnce = () => {
    const card = ids['el-records'].children[0];
    const btn = card.children.find(c => c.tagName === 'BUTTON');
    assert.ok(btn, 'Botão de avançar status deve existir');
    btn.click();
  };

  advanceOnce();
  assert.equal(JSON.parse(localStorage.getItem('minerva_electrical_jobs_v1'))[0].status, 'OS aberta');
  advanceOnce();
  assert.equal(JSON.parse(localStorage.getItem('minerva_electrical_jobs_v1'))[0].status, 'Em execução');
  advanceOnce();
  const finalRec = JSON.parse(localStorage.getItem('minerva_electrical_jobs_v1'))[0];
  assert.equal(finalRec.status, 'Concluída');
  assert.equal(finalRec.history.length, 4);

  // Filtro por status que não bate retorna estado vazio
  ids['el-status-filter'].value = 'Orçamento';
  ids['el-status-filter'].dispatch('change');
  assert.equal(ids['el-records'].children.length, 1);
  assert.match(ids['el-records'].children[0].textContent, /Nenhum registro/i);
});

test('8. Sanitização XSS em MinervaCore e app.js', () => {
  const sandbox = { window: {} };
  sandbox.window = sandbox;
  vm.runInNewContext(readProjectFile('js/modules/core.js'), sandbox);

  const payload = `<script>alert("xss")</script>'&`;
  assert.equal(
    sandbox.MinervaCore.escapeHtml(payload),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&#39;&amp;'
  );

  const appJs = readProjectFile('js/app.js');
  assert.ok(appJs.includes('escHtml(c.name)'));
  assert.ok(appJs.includes('escHtml(t.company)'));
  assert.ok(!readProjectFile('js/electrical.js').includes('innerHTML'));
});

test('9. Alternância de domínio e navegação por teclado', () => {
  const coreSandbox = { window: {} };
  coreSandbox.window = coreSandbox;
  vm.runInNewContext(readProjectFile('js/modules/core.js'), coreSandbox);

  const switcherEl = createMockElement('div', { id: 'domain-switcher' });
  const btnInd = createMockElement('button', { dataset: { domain: 'industrial' } });
  const btnEle = createMockElement('button', { dataset: { domain: 'electrical' } });
  switcherEl.querySelectorAll = () => [btnInd, btnEle];
  const tabMap = createMockElement('button', { dataset: { tab: 'tab-map' } });
  const tabEle = createMockElement('button', { dataset: { tab: 'tab-electrical' } });
  let lastSwitched = null;

  const domSandbox = {
    window: {},
    isClient: false,
    switchTab: id => { lastSwitched = id; },
    MinervaCore: coreSandbox.MinervaCore,
    document: {
      body: { dataset: {} },
      getElementById: id => (id === 'domain-switcher' ? switcherEl : null),
      querySelectorAll: () => [tabMap, tabEle],
      addEventListener: () => {}
    }
  };
  domSandbox.window = domSandbox;
  vm.runInNewContext(readProjectFile('js/modules/domain-switcher.js'), domSandbox);

  assert.equal(domSandbox.MinervaDomainSwitcher.getDomain(), 'industrial');
  btnInd.dispatch('keydown', { key: 'ArrowRight' });
  assert.equal(domSandbox.MinervaDomainSwitcher.getDomain(), 'electrical');
  assert.equal(lastSwitched, 'tab-electrical');
  assert.equal(btnEle._focused, true);

  btnEle.dispatch('keydown', { key: 'ArrowLeft' });
  assert.equal(domSandbox.MinervaDomainSwitcher.getDomain(), 'industrial');
  assert.equal(lastSwitched, 'tab-map');
});

test('10. Validações de erros e estados vazios (JSON corrompido no localStorage)', () => {
  const localStorage = createMemoryStorage({
    minerva_electrical_assets_v1: '{json-invalido'
  });
  const sandbox = { window: {}, localStorage };
  sandbox.window = sandbox;

  vm.runInNewContext(readProjectFile('js/modules/core.js'), sandbox);
  vm.runInNewContext(readProjectFile('js/modules/electrical-assets.js'), sandbox);

  assert.deepEqual(Array.from(sandbox.MinervaCore.readJsonStorage('minerva_electrical_assets_v1', [])), []);
  assert.deepEqual(Array.from(sandbox.MinervaElectricalAssets.loadAssets()), []);
});
