// Módulo Elétrica Residencial e Predial (dados locais no navegador — modo demonstração).
(() => {
  'use strict';

  const el = id => document.getElementById(id);
  if (typeof isClient !== 'undefined' && isClient) {
    const navEl = el('nav-electrical');
    if (navEl) navEl.style.display = 'none';
    return;
  }

  const key = window.MinervaCore?.STORAGE_KEYS?.ELECTRICAL_JOBS || 'minerva_electrical_jobs_v1';
  const priceData = window.MinervaElectricalPrices || window.ELECTRON_PRICE_DATA || { categories: [] };
  const electricalData = window.MinervaElectricalData || window.ELECTRON_DATA || {};
  const knowledgeData = window.MinervaKnowledge || { checklists: [], procedures: [], clientExplanations: [] };
  const assetsStore = window.MinervaElectricalAssets;

  const catalog = (priceData.categories || []).flatMap(c =>
    (c.items || []).map(item => ({ ...item, category: c.name, categoryId: c.id }))
  );

  const select = el('el-service');
  const money = cents => {
    const safe = Number.isFinite(Number(cents)) ? Number(cents) : 0;
    return (safe / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const node = (tag, text, className) => {
    const n = document.createElement(tag);
    if (text !== undefined && text !== null) n.textContent = text;
    if (className) n.className = className;
    return n;
  };

  const read = () => {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(data)) throw new Error('Dados elétricos inválidos.');
    return data;
  };

  const save = data => localStorage.setItem(key, JSON.stringify(data));

  // Sub-navegação interna do domínio Elétrica
  const subtabButtons = Array.from(document.querySelectorAll('[data-el-subtab]'));
  const subtabPanels = Array.from(document.querySelectorAll('[data-el-panel]'));
  function activateSubtab(target) {
    subtabButtons.forEach(btn => {
      const active = btn.dataset.elSubtab === target;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    subtabPanels.forEach(panel => {
      panel.hidden = panel.dataset.elPanel !== target;
    });
  }
  subtabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateSubtab(btn.dataset.elSubtab));
    btn.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const nextIdx = event.key === 'ArrowRight'
        ? (idx + 1) % subtabButtons.length
        : (idx - 1 + subtabButtons.length) % subtabButtons.length;
      subtabButtons[nextIdx].focus();
      activateSubtab(subtabButtons[nextIdx].dataset.elSubtab);
    });
  });
  if (subtabButtons.length) activateSubtab(subtabButtons[0].dataset.elSubtab);

  // Popular catálogo de serviços de referência
  if (select) {
    catalog.forEach((item, i) => {
      select.add(new Option(`${item.category} · ${item.service}`, String(i)));
    });
  }

  function updateReference() {
    if (!select) return;
    const item = catalog[Number(select.value)];
    const noteEl = el('el-note');
    if (noteEl) {
      if (item) {
        const range = `Faixa de referência: ${money(item.min)} a ${money(item.max)} (média ${money(item.average)})`;
        const unit = item.unit ? ` [${item.unit}]` : '';
        const extra = item.issue || item.note || '';
        noteEl.textContent = `${range}${unit} — somente mão de obra (materiais à parte). Valor de referência; confirme escopo e condições antes de orçar. ${extra}`.trim();
      } else {
        noteEl.textContent = 'Catálogo de referência indisponível.';
      }
    }
    const valInput = el('el-value');
    if (valInput) valInput.value = '';
  }

  if (select) {
    select.addEventListener('change', updateReference);
    updateReference();
  }

  // KPIs de atendimento e OS elétricas
  function renderKpis(records) {
    const kpiGrid = el('el-kpi-grid');
    if (!kpiGrid) return;
    kpiGrid.replaceChildren();
    const counts = {
      total: records.length,
      orcamento: records.filter(r => r.status === 'Orçamento').length,
      execucao: records.filter(r => r.status === 'OS aberta' || r.status === 'Em execução').length,
      concluida: records.filter(r => r.status === 'Concluída').length
    };
    [
      ['Atendimentos', counts.total],
      ['Em orçamento', counts.orcamento],
      ['OS ativas', counts.execucao],
      ['Concluídas', counts.concluida]
    ].forEach(([label, value]) => {
      const box = node('div', null, 'el-kpi-card');
      box.append(node('span', label, 'el-kpi-label'), node('strong', String(value), 'el-kpi-value mono-num'));
      kpiGrid.append(box);
    });
  }

  // Renderização de Orçamentos e OS elétricas com filtros e histórico
  function renderRecords() {
    const list = el('el-records');
    if (!list) return;
    list.replaceChildren();

    let records = [];
    try {
      records = read();
    } catch {
      list.append(node('p', 'Não foi possível ler os registros locais.'));
      return;
    }

    renderKpis(records);

    const statusFilter = el('el-status-filter')?.value || 'all';
    const searchQuery = (el('el-search-records')?.value || '').trim().toLowerCase();

    const filtered = records.filter(r => {
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const haystack = `${r.client || ''} ${r.property || ''} ${r.service || ''} ${r.materialsDesc || ''}`.toLowerCase();
      const matchSearch = !searchQuery || haystack.includes(searchQuery);
      return matchStatus && matchSearch;
    });

    if (!filtered.length) {
      list.append(node('p', records.length ? 'Nenhum registro corresponde aos filtros atuais.' : 'Nenhum orçamento ou OS elétrica cadastrada.', 'el-empty'));
      return;
    }

    const nextMap = { 'Orçamento': 'OS aberta', 'OS aberta': 'Em execução', 'Em execução': 'Concluída' };

    filtered.forEach(record => {
      const card = node('article', null, 'el-record-card');
      const header = node('div', null, 'el-record-header');
      header.append(
        node('strong', `${record.client} · ${record.property}`),
        node('span', record.status, `status-badge ${record.status === 'Concluída' ? 'badge-normal' : record.status === 'Orçamento' ? 'badge-warning' : 'badge-critical'}`)
      );

      const laborTotal = (Number(record.quantity) || 1) * (Number(record.unitCents) || 0);
      const materialsCents = Number.isFinite(Number(record.materialsCents)) ? Number(record.materialsCents) : 0;
      const grandTotal = laborTotal + materialsCents;

      const meta = node('p', `Serviço: ${record.service}`, 'el-record-meta');
      const breakdown = node('div', null, 'el-cost-breakdown');
      breakdown.append(
        node('span', `Mão de obra (confirmada): ${record.quantity} × ${money(record.unitCents)} = ${money(laborTotal)}`),
        node('span', `Materiais estimados: ${money(materialsCents)}${record.materialsDesc ? ` (${record.materialsDesc})` : ''}`),
        node('strong', `Total estimado: ${money(grandTotal)}`)
      );

      card.append(header, meta, breakdown);

      if (Array.isArray(record.history) && record.history.length) {
        const histDetails = node('details', null, 'el-history-details');
        histDetails.append(node('summary', `Histórico de status (${record.history.length})`));
        record.history.forEach(h => {
          histDetails.append(node('p', `${h.status} — ${h.at}`, 'el-history-line'));
        });
        card.append(histDetails);
      }

      const next = nextMap[record.status];
      if (next) {
        const button = node('button', `Avançar para ${next}`, 'btn btn-secondary btn-sm');
        button.type = 'button';
        button.addEventListener('click', () => {
          const data = read();
          const found = data.find(r => r.id === record.id);
          if (found && found.status === record.status) {
            found.status = next;
            if (!Array.isArray(found.history)) found.history = [];
            found.history.push({ status: next, at: new Date().toLocaleString('pt-BR') });
            save(data);
            renderRecords();
          }
        });
        card.append(button);
      }

      list.append(card);
    });
  }

  if (el('el-status-filter')) el('el-status-filter').addEventListener('change', renderRecords);
  if (el('el-search-records')) el('el-search-records').addEventListener('input', renderRecords);

  // Formulário de Novo Atendimento / Orçamento
  if (el('electrical-form')) {
    el('electrical-form').addEventListener('submit', event => {
      event.preventDefault();
      const item = catalog[Number(select.value)];
      const client = el('el-client').value.trim();
      const property = el('el-property').value.trim();
      const quantity = Number(el('el-quantity').value);
      const unitCents = Math.round(Number(el('el-value').value) * 100);
      const materialsVal = el('el-materials-value') ? Number(el('el-materials-value').value || 0) : 0;
      const materialsCents = Math.round(materialsVal * 100);
      const materialsDesc = el('el-materials-desc') ? el('el-materials-desc').value.trim() : '';

      if (!item || !client || !property || !Number.isSafeInteger(quantity) || quantity < 1 || !Number.isSafeInteger(unitCents) || unitCents < 0 || !Number.isSafeInteger(materialsCents) || materialsCents < 0) {
        if (el('el-note')) el('el-note').textContent = 'Preencha todos os campos obrigatórios com valores válidos.';
        return;
      }

      try {
        const data = read();
        const now = new Date().toLocaleString('pt-BR');
        data.unshift({
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          client,
          property,
          service: item.service,
          quantity,
          unitCents,
          materialsCents,
          materialsDesc,
          status: 'Orçamento',
          history: [{ status: 'Orçamento', at: now }]
        });
        save(data);
        event.target.reset();
        updateReference();
        renderRecords();
        if (typeof showToast === 'function') showToast('Orçamento salvo localmente (valor de referência confirmado).', 'normal');
      } catch {
        if (el('el-note')) el('el-note').textContent = 'Não foi possível salvar no armazenamento local.';
      }
    });
  }

  // Imóveis, Ambientes, Quadros, Circuitos e Automação Residencial
  function renderAssets() {
    const container = el('el-assets-list');
    if (!container || !assetsStore) return;
    container.replaceChildren();
    const assets = assetsStore.loadAssets();
    if (!assets.length) {
      container.append(node('p', 'Nenhum imóvel ou quadro elétrico cadastrado neste navegador.', 'el-empty'));
      return;
    }

    assets.forEach(asset => {
      const card = node('article', null, 'el-asset-card');
      const top = node('div', null, 'el-record-header');
      top.append(
        node('strong', `${asset.client} — ${asset.propertyName}`),
        node('span', asset.propertyType, 'status-badge badge-normal')
      );
      card.append(top, node('p', asset.address, 'el-record-meta'));

      if (asset.environments?.length) {
        card.append(node('p', `Ambientes: ${asset.environments.join(', ')}`, 'el-asset-detail'));
      }

      const panel = asset.panel || {};
      const protectionBadges = `Disjuntor geral: ${panel.mainBreaker || 'N/D'} · IDR: ${panel.hasIdr ? 'Sim' : 'Não'} · DPS: ${panel.hasDps ? 'Sim' : 'Não'}`;
      card.append(node('p', `Quadro: ${panel.name || 'QDC'} (${protectionBadges})`, 'el-asset-detail'));

      if (panel.circuits?.length) {
        const cList = node('div', null, 'el-tag-list');
        panel.circuits.forEach(c => {
          const flags = [c.breaker, c.idr ? 'IDR' : null, c.dps ? 'DPS' : null].filter(Boolean).join(' · ');
          cList.append(node('span', `${c.name} (${flags})`, 'el-tag'));
        });
        card.append(cList);
      }

      if (asset.automation?.enabled) {
        const assistants = (asset.automation.assistants || []).join(', ') || 'Sem assistente informado';
        const devices = (asset.automation.devices || []).join('; ') || 'Dispositivos a definir';
        card.append(node('p', `Automação residencial (${assistants}): ${devices}`, 'el-asset-detail'));
      }

      const delBtn = node('button', 'Remover imóvel', 'btn btn-secondary btn-sm');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        assetsStore.removeAsset(asset.id);
        renderAssets();
      });
      card.append(delBtn);
      container.append(card);
    });
  }

  if (el('el-asset-form') && assetsStore) {
    el('el-asset-form').addEventListener('submit', event => {
      event.preventDefault();
      const client = el('el-asset-client').value.trim();
      const propertyName = el('el-asset-property').value.trim();
      const propertyType = el('el-asset-type').value;
      const address = el('el-asset-address').value.trim();
      const environments = el('el-asset-envs').value.split(',').map(s => s.trim()).filter(Boolean);
      const panelName = el('el-asset-panel').value.trim();
      const mainBreaker = el('el-asset-breaker').value.trim();
      const hasIdr = el('el-asset-idr').checked;
      const hasDps = el('el-asset-dps').checked;
      const circuitsRaw = el('el-asset-circuits').value.split(',').map(s => s.trim()).filter(Boolean);
      const circuits = circuitsRaw.map(name => ({ name, breaker: 'Conforme projeto', idr: hasIdr, dps: hasDps }));
      const autoDevices = el('el-asset-automation').value.split(',').map(s => s.trim()).filter(Boolean);
      const autoEnabled = el('el-asset-auto-enabled').checked || autoDevices.length > 0;

      if (!client || !propertyName) return;

      assetsStore.addAsset({
        client,
        propertyName,
        propertyType,
        address,
        environments,
        panel: { name: panelName || 'QDC Principal', mainBreaker: mainBreaker || 'A confirmar', hasIdr, hasDps, circuits },
        automation: { enabled: autoEnabled, assistants: autoEnabled ? ['Alexa / Google Home'] : [], devices: autoDevices }
      });
      event.target.reset();
      renderAssets();
      if (typeof showToast === 'function') showToast('Imóvel e quadro elétrico salvos localmente.', 'normal');
    });
  }

  // Triagem Comercial (simulação local)
  function classifyCommercialMessage(rawMessage) {
    const message = String(rawMessage || '').toLowerCase();
    if (/preço|valor|orçamento|quanto|custa/.test(message)) {
      return 'Triagem: Solicitação de orçamento. Os valores do catálogo são apenas referências de mão de obra; encaminhe para avaliação técnica da equipe e levantamento de materiais.';
    }
    if (/quadro|disjuntor|idr|dps|curto|aterramento|choque/.test(message)) {
      return 'Triagem: Demanda prioritária de proteção/quadro elétrico (Linha Técnica). Confirme tipo de imóvel, padrão de entrada e agende inspeção técnica.';
    }
    if (/automação|alexa|google home|interruptor inteligente|relé|rotina|smart/.test(message)) {
      return 'Triagem: Automação residencial dentro do escopo. Verifique disponibilidade de neutro nas caixas, rede Wi-Fi e ambientes desejados.';
    }
    if (/tomada|chuveiro|lâmpada|luminária|ventilador|interruptor|elétrica|instalação|manutenção/.test(message)) {
      return 'Triagem: Serviço elétrico dentro do escopo. Confirme tipo de imóvel (residencial, predial ou comercial) e quantidade de pontos.';
    }
    return 'Triagem: Solicite mais detalhes sobre o serviço e o imóvel para confirmar se a demanda está dentro do escopo da Linha Técnica.';
  }

  if (el('el-chat-form')) {
    el('el-chat-form').addEventListener('submit', event => {
      event.preventDefault();
      if (el('el-reply')) {
        el('el-reply').textContent = classifyCommercialMessage(el('el-chat').value);
      }
    });
  }

  // Marketing e Conteúdo
  const marketing = el('el-marketing');
  if (marketing) {
    marketing.replaceChildren();
    const addSection = (title, builder) => {
      const block = node('div', null, 'el-content-block');
      block.append(node('h3', title));
      builder(block);
      marketing.append(block);
    };

    if ((electricalData.calendar || []).length) {
      addSection('Calendário Editorial', block => {
        electricalData.calendar.forEach(item => {
          block.append(node('p', `${item.day} · ${item.format} — ${item.title} (${item.goal})`, 'el-content-item'));
        });
      });
    }

    const addDetailsList = (title, list, getLines) => {
      if (!list?.length) return;
      addSection(title, block => {
        list.forEach(item => {
          const details = node('details', null, 'el-details');
          details.append(node('summary', item.title));
          getLines(item).filter(Boolean).forEach(line => details.append(node('p', line)));
          block.append(details);
        });
      });
    };

    addDetailsList('Campanhas Sazonais', electricalData.seasonalCampaigns, x => [x.season ? `Período: ${x.season}` : '', x.focus, x.valueNote]);
    addDetailsList('Sequências de Stories', electricalData.storiesSequences, x => x.steps || []);
    addDetailsList('Roteiros de Reels', electricalData.reelsScripts, x => [x.duration ? `Duração: ${x.duration}` : '', ...(x.points || [])]);
    addDetailsList('Estratégias de Engajamento', electricalData.engagementStrategies, x => x.items || []);
  }

  // Base Técnica Minerva (Conhecimento Técnico Minerva)
  function renderKnowledge(filterText = '') {
    const container = el('el-knowledge');
    if (!container) return;
    container.replaceChildren();
    const q = filterText.trim().toLowerCase();
    const matches = str => !q || String(str || '').toLowerCase().includes(q);

    const addGroup = (title, items, renderItem) => {
      const visible = (items || []).filter(renderItem.match);
      if (!visible.length) return;
      const block = node('div', null, 'el-content-block');
      block.append(node('h3', title));
      visible.forEach(item => block.append(renderItem.build(item)));
      container.append(block);
    };

    addGroup('Checklists Técnicos', knowledgeData.checklists, {
      match: x => matches(`${x.title} ${x.category} ${(x.items || []).join(' ')}`),
      build: x => {
        const d = node('details', null, 'el-details');
        d.append(node('summary', `${x.title} · ${x.category}`));
        (x.items || []).forEach(step => d.append(node('p', `☐ ${step}`)));
        return d;
      }
    });

    addGroup('Procedimentos Operacionais', knowledgeData.procedures, {
      match: x => matches(`${x.title} ${x.category} ${(x.steps || []).join(' ')}`),
      build: x => {
        const d = node('details', null, 'el-details');
        d.append(node('summary', `${x.title} · ${x.category}`));
        (x.steps || []).forEach((step, idx) => d.append(node('p', `${idx + 1}. ${step}`)));
        return d;
      }
    });

    addGroup('Explicações para Clientes', knowledgeData.clientExplanations, {
      match: x => matches(`${x.title} ${x.category} ${x.summary} ${x.text}`),
      build: x => {
        const d = node('details', null, 'el-details');
        d.append(node('summary', `${x.title} · ${x.category}`));
        d.append(node('p', x.summary, 'el-record-meta'));
        d.append(node('p', x.text));
        return d;
      }
    });

    if (!container.children.length) {
      container.append(node('p', 'Nenhum conteúdo técnico encontrado para esta busca.', 'el-empty'));
    }
  }

  if (el('el-knowledge-search')) {
    el('el-knowledge-search').addEventListener('input', e => renderKnowledge(e.target.value));
  }

  // Identidade e Serviços
  const identity = el('el-identity');
  if (identity) {
    identity.replaceChildren();
    (electricalData.identityCards || []).forEach(item => {
      const d = node('details', null, 'el-details');
      d.append(node('summary', item.title));
      (item.items || []).forEach(line => d.append(node('p', line)));
      identity.append(d);
    });
    (electricalData.services || []).forEach(item => {
      const d = node('details', null, 'el-details');
      d.append(node('summary', `${item.categoryLabel || 'Serviço'} · ${item.title}`));
      d.append(node('p', item.description));
      if (item.tags?.length) d.append(node('p', `Tags: ${item.tags.join(' · ')}`, 'el-record-meta'));
      identity.append(d);
    });
  }

  renderRecords();
  renderAssets();
  renderKnowledge();
})();
