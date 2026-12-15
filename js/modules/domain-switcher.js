/* Seletor de domínio do Minerva: separa visual e estruturalmente
 * o domínio Industrial do domínio Elétrica Residencial e Predial,
 * sem alterar autenticação, RBAC, IDs, data-tab ou chaves do localStorage.
 */
(() => {
  'use strict';

  const core = window.MinervaCore || {
    DOMAINS: { INDUSTRIAL: 'industrial', ELECTRICAL: 'electrical' },
    ELECTRICAL_TABS: ['tab-electrical']
  };

  const switcher = document.getElementById('domain-switcher');
  if (!switcher) return;

  const buttons = Array.from(switcher.querySelectorAll('[data-domain]'));
  const clientMode = typeof isClient !== 'undefined' && Boolean(isClient);
  const electricalTabs = new Set(core.ELECTRICAL_TABS);

  let currentDomain = core.DOMAINS.INDUSTRIAL;
  let lastIndustrialTab = 'tab-map';

  function isElectricalTab(tabId) {
    return electricalTabs.has(tabId);
  }

  function syncNavVisibility(domain) {
    document.querySelectorAll('.nav-tab[data-tab]').forEach(tabBtn => {
      const tabId = tabBtn.dataset.tab;
      const belongsToElectrical = isElectricalTab(tabId);
      const shouldShow = domain === core.DOMAINS.ELECTRICAL
        ? belongsToElectrical
        : !belongsToElectrical;
      tabBtn.classList.toggle('domain-hidden', !shouldShow);
    });
  }

  function updateSwitcherButtons(domain) {
    buttons.forEach(btn => {
      const isActive = btn.dataset.domain === domain;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    document.body.dataset.domain = domain;
  }

  function setDomain(domain, options = {}) {
    if (clientMode && domain === core.DOMAINS.ELECTRICAL) return;
    const targetDomain = domain === core.DOMAINS.ELECTRICAL
      ? core.DOMAINS.ELECTRICAL
      : core.DOMAINS.INDUSTRIAL;

    currentDomain = targetDomain;
    updateSwitcherButtons(targetDomain);
    syncNavVisibility(targetDomain);

    if (!options.skipTabSwitch && typeof switchTab === 'function') {
      const targetTab = targetDomain === core.DOMAINS.ELECTRICAL
        ? 'tab-electrical'
        : lastIndustrialTab;
      switchTab(targetTab);
    }
  }

  // Perfil cliente permanece restrito ao domínio Industrial
  if (clientMode) {
    switcher.hidden = true;
    document.body.dataset.domain = core.DOMAINS.INDUSTRIAL;
    syncNavVisibility(core.DOMAINS.INDUSTRIAL);
    return;
  }

  buttons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      setDomain(btn.dataset.domain);
    });
    btn.addEventListener('keydown', event => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const nextIdx = event.key === 'ArrowRight'
        ? (idx + 1) % buttons.length
        : (idx - 1 + buttons.length) % buttons.length;
      buttons[nextIdx].focus();
      setDomain(buttons[nextIdx].dataset.domain);
    });
  });

  // Mantém o seletor sincronizado se alguma aba for acionada diretamente
  document.addEventListener('click', event => {
    const tabBtn = event.target.closest('.nav-tab[data-tab]');
    if (!tabBtn) return;
    const tabId = tabBtn.dataset.tab;
    if (isElectricalTab(tabId)) {
      if (currentDomain !== core.DOMAINS.ELECTRICAL) {
        setDomain(core.DOMAINS.ELECTRICAL, { skipTabSwitch: true });
      }
    } else {
      lastIndustrialTab = tabId;
      if (currentDomain !== core.DOMAINS.INDUSTRIAL) {
        setDomain(core.DOMAINS.INDUSTRIAL, { skipTabSwitch: true });
      }
    }
  });

  // Estado inicial: domínio Industrial ativo
  setDomain(core.DOMAINS.INDUSTRIAL, { skipTabSwitch: true });

  window.MinervaDomainSwitcher = Object.freeze({
    setDomain,
    getDomain: () => currentDomain
  });
})();
