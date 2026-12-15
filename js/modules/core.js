/* Núcleo compartilhado do Minerva.
 * Preserva integralmente as chaves existentes do localStorage e define
 * metadados de domínios e utilitários comuns.
 */
(() => {
  'use strict';

  const DOMAINS = Object.freeze({
    INDUSTRIAL: 'industrial',
    ELECTRICAL: 'electrical'
  });

  const STORAGE_KEYS = Object.freeze({
    USERS: 'minerva_users',
    SESSION: 'minerva_session',
    COMPANIES: 'minerva_companies_v1',
    TICKETS: 'minerva_tickets_v1',
    ELECTRICAL_JOBS: 'minerva_electrical_jobs_v1'
  });

  const INDUSTRIAL_TABS = Object.freeze([
    'tab-map',
    'tab-monitor',
    'tab-tickets',
    'tab-logistics',
    'tab-crud',
    'tab-notion',
    'tab-history'
  ]);

  const ELECTRICAL_TABS = Object.freeze([
    'tab-electrical'
  ]);

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[char]));
  }

  function formatCurrencyFromCents(cents) {
    const safeCents = Number.isFinite(Number(cents)) ? Number(cents) : 0;
    return (safeCents / 100).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function writeJsonStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  window.MinervaCore = Object.freeze({
    DOMAINS,
    STORAGE_KEYS,
    INDUSTRIAL_TABS,
    ELECTRICAL_TABS,
    escapeHtml,
    formatCurrencyFromCents,
    readJsonStorage,
    writeJsonStorage
  });
})();
