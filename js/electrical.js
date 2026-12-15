// Área elétrica local de demonstração. Os dados permanecem neste navegador.
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  if (isClient) { el('nav-electrical').style.display = 'none'; return; }
  const key = 'minerva_electrical_jobs_v1';
  const catalog = (window.ELECTRON_PRICE_DATA?.categories || []).flatMap(c =>
    c.items.map(item => ({ ...item, category: c.name })));
  const select = el('el-service');
  const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const read = () => {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(data)) throw new Error('Dados elétricos inválidos.');
    return data;
  };
  const save = data => localStorage.setItem(key, JSON.stringify(data));
  const node = (tag, text) => { const n = document.createElement(tag); n.textContent = text; return n; };
  catalog.forEach((item, i) => select.add(new Option(`${item.category} · ${item.service}`, String(i))));
  function updateReference() {
    const item = catalog[Number(select.value)];
    el('el-note').textContent = item ? `Referência de mão de obra: ${money(item.average)}. Confirme o valor e as condições antes de orçar. ${item.issue || ''}` : 'Catálogo indisponível.';
    el('el-value').value = '';
  }
  select.addEventListener('change', updateReference);
  updateReference();
  function render() {
    const list = el('el-records');
    list.replaceChildren();
    const records = read();
    if (!records.length) list.append(node('p', 'Nenhum orçamento cadastrado.'));
    records.forEach(record => {
      const card = document.createElement('article');
      card.className = 'role-history';
      card.append(node('strong', `${record.client} · ${record.status}`),
        node('p', `${record.property} · ${record.service}`),
        node('p', `${record.quantity} × ${money(record.unitCents)} = ${money(record.quantity * record.unitCents)}`));
      const next = { 'Orçamento': 'OS aberta', 'OS aberta': 'Em execução', 'Em execução': 'Concluída' }[record.status];
      if (next) {
        const button = node('button', `Avançar para ${next}`);
        button.className = 'btn btn-secondary';
        button.addEventListener('click', () => {
          const data = read();
          const found = data.find(r => r.id === record.id);
          if (found && found.status === record.status) { found.status = next; save(data); render(); }
        });
        card.append(button);
      }
      list.append(card);
    });
  }
  el('electrical-form').addEventListener('submit', event => {
    event.preventDefault();
    const item = catalog[Number(select.value)];
    const client = el('el-client').value.trim(), property = el('el-property').value.trim();
    const quantity = Number(el('el-quantity').value), unitCents = Math.round(Number(el('el-value').value) * 100);
    if (!item || !client || !property || !Number.isSafeInteger(quantity) || quantity < 1 || !Number.isSafeInteger(unitCents) || unitCents < 0) return;
    try {
      const data = read();
      data.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, client, property, service: item.service, quantity, unitCents, status: 'Orçamento' });
      save(data); event.target.reset(); updateReference(); render();
    } catch { el('el-note').textContent = 'Não foi possível salvar no armazenamento local.'; }
  });
  el('el-chat-form').addEventListener('submit', event => {
    event.preventDefault();
    const message = el('el-chat').value.toLowerCase();
    el('el-reply').textContent = /preço|valor|orçamento|quanto/.test(message)
      ? 'Orçamento requer avaliação da equipe e das condições do imóvel.'
      : /automação|alexa|tomada|chuveiro|quadro|elétrica|lâmpada|interruptor/.test(message)
        ? 'Demanda possivelmente dentro do escopo. Confirme o serviço e o tipo de imóvel.'
        : 'Solicite detalhes para confirmar se o serviço está no escopo.';
  });
  const marketing = el('el-marketing');
  (window.ELECTRON_DATA?.calendar || []).forEach(item => marketing.append(node('p', `${item.day} · ${item.format} — ${item.title}`)));
  const identity = el('el-identity');
  (window.ELECTRON_DATA?.identityCards || []).forEach(item => {
    const p = node('p', [item.title, ...(item.items || [])].filter(Boolean).join(' · '));
    identity.append(p);
  });
  const data = window.ELECTRON_DATA || {};
  const addContent = (target, title, content) => {
    const details = document.createElement('details');
    details.append(node('summary', title));
    (Array.isArray(content) ? content : [content]).filter(Boolean).forEach(text => details.append(node('p', text)));
    target.append(details);
  };
  (data.storiesSequences || []).forEach(x => addContent(marketing, x.title, x.steps));
  (data.reelsScripts || []).forEach(x => addContent(marketing, x.title, x.points));
  (data.seasonalCampaigns || []).forEach(x => addContent(marketing, x.title, [x.focus, x.valueNote]));
  (data.engagementStrategies || []).forEach(x => addContent(marketing, x.title, x.items));
  (data.services || []).forEach(x => addContent(identity, x.title, [x.description, ...(x.tags || [])]));
  render();
})();
