/* Gestão local de Clientes, Imóveis, Ambientes, Quadros Elétricos (QDC),
 * Circuitos (disjuntores, IDR, DPS) e Automação Residencial.
 * Dados armazenados localmente no navegador sob minerva_electrical_assets_v1.
 */
(() => {
  'use strict';

  const ASSETS_KEY = 'minerva_electrical_assets_v1';

  const DEMO_ASSETS = [
    {
      id: 'asset-demo-1',
      client: 'Residência Família Andrade (Demo)',
      propertyName: 'Apartamento 82 — Bloco B',
      propertyType: 'Residencial',
      address: 'Av. Goiás, 1420 — São Caetano do Sul / SP',
      environments: ['Sala de Estar', 'Cozinha', 'Suíte Master', 'Banheiro Social'],
      panel: {
        name: 'QDC Principal — 18 circuitos',
        mainBreaker: '63A Bipolar',
        hasIdr: true,
        hasDps: true,
        circuits: [
          { name: 'Iluminação Social', breaker: '10A', idr: true, dps: true },
          { name: 'Tomadas Cozinha (TUG)', breaker: '20A', idr: true, dps: true },
          { name: 'Chuveiro Suíte 220V', breaker: '32A', idr: true, dps: true }
        ]
      },
      automation: {
        enabled: true,
        assistants: ['Alexa', 'Google Home'],
        devices: ['Interruptor inteligente 3 teclas (Sala)', 'Mini relé programável (Varanda)']
      }
    }
  ];

  function loadAssets() {
    try {
      const raw = localStorage.getItem(ASSETS_KEY);
      if (!raw) {
        localStorage.setItem(ASSETS_KEY, JSON.stringify(DEMO_ASSETS));
        return JSON.parse(JSON.stringify(DEMO_ASSETS));
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAssets(assets) {
    localStorage.setItem(ASSETS_KEY, JSON.stringify(assets));
  }

  function addAsset(payload) {
    const assets = loadAssets();
    const record = {
      id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      client: String(payload.client || '').trim(),
      propertyName: String(payload.propertyName || '').trim(),
      propertyType: String(payload.propertyType || 'Residencial').trim(),
      address: String(payload.address || '').trim(),
      environments: Array.isArray(payload.environments) ? payload.environments.filter(Boolean) : [],
      panel: {
        name: String(payload.panel?.name || 'QDC Principal').trim(),
        mainBreaker: String(payload.panel?.mainBreaker || 'Não informado').trim(),
        hasIdr: Boolean(payload.panel?.hasIdr),
        hasDps: Boolean(payload.panel?.hasDps),
        circuits: Array.isArray(payload.panel?.circuits) ? payload.panel.circuits : []
      },
      automation: {
        enabled: Boolean(payload.automation?.enabled),
        assistants: Array.isArray(payload.automation?.assistants) ? payload.automation.assistants : [],
        devices: Array.isArray(payload.automation?.devices) ? payload.automation.devices : []
      }
    };
    assets.unshift(record);
    saveAssets(assets);
    return record;
  }

  function removeAsset(id) {
    const assets = loadAssets().filter(item => item.id !== id);
    saveAssets(assets);
    return assets;
  }

  window.MinervaElectricalAssets = Object.freeze({
    ASSETS_KEY,
    loadAssets,
    saveAssets,
    addAsset,
    removeAsset
  });
})();
