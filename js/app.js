// Sanitização segura de HTML dinâmico (compartilhada com MinervaCore)
const escHtml = value => (window.MinervaCore && typeof window.MinervaCore.escapeHtml === 'function')
  ? window.MinervaCore.escapeHtml(value)
  : String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

// Verificar sessão
const sessionRaw = localStorage.getItem('minerva_session');
if (!sessionRaw) {
  window.location.href = 'index.html';
}
const session = JSON.parse(sessionRaw);
document.getElementById('user-greeting').textContent = `Olá, ${session.name}`;
const isClient = session.role === 'client';
const roleBadge = document.getElementById('role-badge');
if (isClient) {
  roleBadge.textContent = 'Cliente';
  roleBadge.className = 'status-badge badge-warning';
  document.getElementById('nav-logistics').style.display = 'none';
  document.getElementById('nav-crud').style.display = 'none';
  document.getElementById('nav-notion').style.display = 'none';
  const clearBtn = document.getElementById('clear-resolved-btn');
  if (clearBtn) clearBtn.style.display = 'none';
  const restoreBtn = document.getElementById('restore-demo-btn');
  if (restoreBtn) restoreBtn.style.display = 'none';
  const picker = document.getElementById('monitor-company-picker');
  if (picker) picker.style.display = 'none';
}

document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('minerva_session');
  window.location.href = 'index.html';
});

const notifBtn = document.getElementById('notif-btn');
const notifDropdown = document.getElementById('notif-dropdown');

function renderNotifDropdown() {
  if (!notifDropdown) return;
  const alerts = [];
  getVisibleCompanies().forEach(comp => {
    comp.machines.forEach(maq => {
      maq.sensors.forEach(sens => {
        const st = getSensorStatus(sens);
        if (st === 'critical' || st === 'warning') {
          alerts.push({ comp, maq, sens, st });
        }
      });
    });
  });

  alerts.sort((a, b) => (a.st === 'critical' ? 0 : 1) - (b.st === 'critical' ? 0 : 1));

  if (alerts.length === 0) {
    notifDropdown.innerHTML = `
      <div class="notif-header">Alertas Ativos</div>
      <div class="notif-empty">Todos os sensores operando normalmente.</div>
    `;
    return;
  }

  notifDropdown.innerHTML = `
    <div class="notif-header">Alertas Ativos (${alerts.length})</div>
    ${alerts.map(({ comp, maq, sens, st }) => `
      <button type="button" class="notif-item" role="menuitem" onclick="openSensorFromNotif('${comp.id}','${maq.id}','${sens.id}')">
        <div class="notif-item-top">
          <span>${comp.name}</span>
          <span class="status-badge badge-${st}">${statusLabel(st)}</span>
        </div>
        <div class="notif-item-sub">${maq.name} &bull; ${sens.name} &bull; <strong>${formatSensorReading(sens)}</strong></div>
      </button>
    `).join('')}
  `;
}

window.openSensorFromNotif = function(compId, maqId, sensId) {
  if (notifDropdown) notifDropdown.classList.remove('open');
  if (notifBtn) notifBtn.setAttribute('aria-expanded', 'false');
  selectedCompanyId = compId;
  selectedMachineId = maqId;
  selectedSensorId = sensId;
  switchTab('tab-monitor');
  renderMonitor();
  document.querySelector('.monitor-toolbar')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

notifBtn.addEventListener('click', e => {
  e.stopPropagation();
  const willOpen = !notifDropdown.classList.contains('open');
  notifDropdown.classList.toggle('open', willOpen);
  notifBtn.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) renderNotifDropdown();
});

document.addEventListener('click', e => {
  if (notifDropdown && notifDropdown.classList.contains('open') && !e.target.closest('.notif-wrapper')) {
    notifDropdown.classList.remove('open');
    notifBtn.setAttribute('aria-expanded', 'false');
  }
});

let companies = loadCompanies();
function getVisibleCompanies() {
  if (isClient) {
    return companies.filter(c => c.id === session.companyId);
  }
  return companies;
}

let selectedCompanyId = getVisibleCompanies()[0]?.id || null;
let selectedMachineId = null;
let selectedSensorId = null;
let monitorStatusFilter = 'all';
let monitorSearchQuery = '';
let ticketsSearchQuery = '';
let simulationPaused = false;
const criticalEventsLog = [];
let mapStatusFilter = 'all';
let map = null;
let markersLayer = null;
let routeLayer = null;
let lastMapSignature = '';
const TICKETS_KEY = 'minerva_tickets';

function recordCriticalEvent(comp, maq, sens) {
  criticalEventsLog.unshift({
    time: new Date().toLocaleTimeString('pt-BR'),
    compId: comp.id,
    compName: comp.name,
    maqId: maq.id,
    maqName: maq.name,
    sensId: sens.id,
    sensName: sens.name,
    reading: formatSensorReading(sens)
  });
  if (criticalEventsLog.length > 30) criticalEventsLog.pop();
  renderCriticalEventsLog();
}

function renderCriticalEventsLog() {
  const listEl = document.getElementById('critical-events-list');
  const countEl = document.getElementById('critical-log-count');
  if (!listEl) return;

  const visibleIds = new Set(getVisibleCompanies().map(c => c.id));
  const recent = criticalEventsLog.filter(ev => visibleIds.has(ev.compId)).slice(0, 5);

  if (countEl) {
    countEl.textContent = `${recent.length} ${recent.length === 1 ? 'registro' : 'registros'}`;
    countEl.className = `status-badge ${recent.length > 0 ? 'badge-critical' : 'badge-normal'}`;
  }

  if (recent.length === 0) {
    listEl.innerHTML = '<div style="font-size:0.83rem;color:var(--text-muted);padding:4px 2px;">Nenhum evento crítico registrado nesta sessão.</div>';
    return;
  }

  listEl.innerHTML = recent.map(ev => `
    <button type="button" class="critical-event-item" onclick="openSensorFromNotif('${ev.compId}','${ev.maqId}','${ev.sensId}')">
      <div>
        <strong>${ev.compName}</strong> &bull; ${ev.maqName} &bull; ${ev.sensName}
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="status-badge badge-critical mono-num">${ev.reading}</span>
        <span class="mono-num" style="font-size:0.76rem;color:var(--text-muted);">${ev.time}</span>
      </div>
    </button>
  `).join('');
}

function seedInitialCriticalEvents() {
  companies.forEach(comp => {
    comp.machines.forEach(maq => {
      maq.sensors.forEach(sens => {
        if (getSensorStatus(sens) === 'critical') {
          criticalEventsLog.push({
            time: new Date().toLocaleTimeString('pt-BR'),
            compId: comp.id,
            compName: comp.name,
            maqId: maq.id,
            maqName: maq.name,
            sensId: sens.id,
            sensName: sens.name,
            reading: formatSensorReading(sens)
          });
        }
      });
    });
  });
}

const simToggleBtn = document.getElementById('sim-toggle-btn');
if (simToggleBtn) {
  simToggleBtn.addEventListener('click', () => {
    simulationPaused = !simulationPaused;
    const dot = document.getElementById('live-dot');
    const label = document.getElementById('live-label');
    if (dot) dot.classList.toggle('paused', simulationPaused);
    if (label) label.textContent = simulationPaused ? 'PAUSADO' : 'AO VIVO';
    simToggleBtn.textContent = simulationPaused ? 'Retomar' : 'Pausar';
    simToggleBtn.setAttribute('aria-label', simulationPaused ? 'Retomar simulação' : 'Pausar simulação');
    if (!simulationPaused) updateLiveClock();
  });
}

function loadTickets() {
  try {
    return JSON.parse(localStorage.getItem(TICKETS_KEY) || '[]');
  } catch {
    return [];
  }
}
function saveTickets(tickets) {
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
}

function updateLiveClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  el.textContent = new Date().toLocaleTimeString('pt-BR');
}

// Navegação por abas
function switchTab(tabId) {
  if (isClient && ['tab-crud', 'tab-logistics', 'tab-notion', 'tab-electrical'].includes(tabId)) return;
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelector(`.nav-tab[data-tab="${tabId}"]`).classList.add('active');
  document.getElementById(tabId).classList.add('active');
  if (tabId === 'tab-map' && map) {
    setTimeout(() => map.invalidateSize(), 150);
  }
}

document.querySelectorAll('.nav-tab').forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

// Classificação de status do sensor
function getSensorStatus(sensor) {
  if (sensor.type.startsWith('NA') || sensor.type.startsWith('NF')) {
    return sensor.value === 1 ? 'normal' : 'critical';
  }
  if (sensor.value >= sensor.crit || sensor.value < sensor.min * 0.8) return 'critical';
  if (sensor.value > sensor.max || sensor.value < sensor.min) return 'warning';
  return 'normal';
}

function getCompanyStatus(company) {
  let worst = 'normal';
  for (const m of company.machines) {
    for (const s of m.sensors) {
      const st = getSensorStatus(s);
      if (st === 'critical') return 'critical';
      if (st === 'warning') worst = 'warning';
    }
  }
  return worst;
}

function statusLabel(status) {
  if (status === 'critical') return 'Criticidade';
  if (status === 'warning') return 'Ponto de Atenção';
  return 'Normal';
}

function formatSensorReading(sensor) {
  if (sensor.type.startsWith('NA') || sensor.type.startsWith('NF')) {
    return sensor.value === 1 ? 'Normal (1)' : 'Falha (0)';
  }
  return `${sensor.value} ${sensor.unit}`;
}

// Atualizar estatísticas globais e barra de saúde
function updateStats() {
  let machineCount = 0;
  let sensorCount = 0;
  let normalCount = 0;
  let warningCount = 0;
  let criticalCount = 0;

  getVisibleCompanies().forEach(c => {
    machineCount += c.machines.length;
    c.machines.forEach(m => {
      sensorCount += m.sensors.length;
      m.sensors.forEach(s => {
        const st = getSensorStatus(s);
        if (st === 'critical') criticalCount++;
        else if (st === 'warning') warningCount++;
        else normalCount++;
      });
    });
  });

  document.getElementById('stat-companies').textContent = getVisibleCompanies().length;
  document.getElementById('stat-machines').textContent = machineCount;
  document.getElementById('stat-sensors').textContent = sensorCount;
  document.getElementById('stat-critical').textContent = criticalCount;
  document.getElementById('notif-count').textContent = criticalCount;

  const legendEl = document.getElementById('health-strip-legend');
  const trackEl = document.getElementById('health-strip-track');
  if (legendEl && trackEl) {
    const total = sensorCount || 1;
    const pNorm = sensorCount ? ((normalCount / total) * 100).toFixed(0) : 0;
    const pWarn = sensorCount ? ((warningCount / total) * 100).toFixed(0) : 0;
    const pCrit = sensorCount ? ((criticalCount / total) * 100).toFixed(0) : 0;
    legendEl.innerHTML = `
      <span><i class="legend-dot dot-normal"></i> Normal: <strong class="mono-num">${normalCount} (${pNorm}%)</strong></span>
      <span><i class="legend-dot dot-warning"></i> Atenção: <strong class="mono-num">${warningCount} (${pWarn}%)</strong></span>
      <span><i class="legend-dot dot-critical"></i> Crítico: <strong class="mono-num">${criticalCount} (${pCrit}%)</strong></span>
    `;
    trackEl.innerHTML = sensorCount === 0
      ? ''
      : `
        <div class="health-seg seg-normal" style="width:${(normalCount / total) * 100}%" title="Normal: ${normalCount}"></div>
        <div class="health-seg seg-warning" style="width:${(warningCount / total) * 100}%" title="Atenção: ${warningCount}"></div>
        <div class="health-seg seg-critical" style="width:${(criticalCount / total) * 100}%" title="Crítico: ${criticalCount}"></div>
      `;
  }

  if (notifDropdown && notifDropdown.classList.contains('open')) {
    renderNotifDropdown();
  }
}

// Pinos customizados estilo Google Maps
function createPinIcon(type, label = '') {
  const colors = {
    hq: '#1e3a8a',
    normal: '#16a34a',
    warning: '#ca8a04',
    critical: '#dc2626'
  };
  const fill = colors[type] || '#1e3a8a';
  return L.divIcon({
    className: 'custom-pin-wrapper',
    html: `
      <div style="position:relative;width:26px;height:34px;">
        <svg viewBox="0 0 32 42" width="26" height="34" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.28));">
          <path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 26 16 26s16-14 16-26C32 7.16 24.84 0 16 0z" fill="${fill}" stroke="#ffffff" stroke-width="2"/>
        </svg>
        <span style="position:absolute;top:5px;left:0;width:26px;text-align:center;color:#ffffff;font-weight:800;font-size:11px;line-height:1;">${label}</span>
      </div>
    `,
    iconSize: [26, 34],
    iconAnchor: [13, 34],
    popupAnchor: [0, -30]
  });
}

// Mapa do Brasil (Leaflet)
function initMap() {
  map = L.map('brazil-map', {
    minZoom: 4,
    maxBounds: [[-34.5, -74.5], [5.5, -34.0]],
    maxBoundsViscosity: 1.0
  }).setView([-23.2, -46.8], 6);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);
  routeLayer = L.layerGroup().addTo(map);
  let lastZoomLow = map.getZoom() < 9;
  map.on('zoomend', () => {
    const isLow = map.getZoom() < 9;
    if (isLow !== lastZoomLow) {
      lastZoomLow = isLow;
      renderMapMarkers(false);
    }
  });
  renderMapMarkers(false);
}

function drawLogisticsRoute(companyId, fuel = null) {
  if (!routeLayer || !map) return;
  routeLayer.clearLayers();
  const comp = companies.find(c => c.id === companyId);
  if (!comp) return;

  const activeFuel = fuel || document.getElementById('log-fuel')?.value || 'gasoline';
  const straightKm = haversineKm(MINERVA_HQ.lat, MINERVA_HQ.lng, comp.lat, comp.lng);
  const roadKm = Math.max(5, straightKm * 1.22);
  const isUrban = roadKm < 35;
  const kmPerLiter = isUrban ? VEHICLE_SPECS.urban[activeFuel] : VEHICLE_SPECS.highway[activeFuel];
  const litersOneWay = roadKm / kmPerLiter;
  const fuelLabel = activeFuel === 'gasoline' ? 'Gasolina' : 'Etanol';

  const line = L.polyline(
    [[MINERVA_HQ.lat, MINERVA_HQ.lng], [comp.lat, comp.lng]],
    { color: '#0f2942', weight: 3.5, opacity: 0.9, dashArray: '8, 8' }
  ).addTo(routeLayer);

  line.bindTooltip(
    `<strong>Rota até ${comp.name}</strong><br/>${roadKm.toFixed(1)} km &bull; ${litersOneWay.toFixed(2)} L (${fuelLabel} — Strada 1.3)`,
    { sticky: true }
  );
  return line;
}

window.viewRouteOnMap = function(companyId) {
  if (isClient) return;
  const comp = companies.find(c => c.id === companyId);
  if (!comp) return;
  switchTab('tab-map');
  const line = drawLogisticsRoute(companyId);
  if (map) {
    document.getElementById('brazil-map')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    map.fitBounds([[MINERVA_HQ.lat, MINERVA_HQ.lng], [comp.lat, comp.lng]], { padding: [50, 50], maxZoom: 8 });
    if (line) line.openTooltip();
  }
};

document.querySelectorAll('#map-status-filters .filter-pill').forEach(btn => {
  btn.addEventListener('click', () => {
    mapStatusFilter = btn.dataset.filter;
    document.querySelectorAll('#map-status-filters .filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderMapMarkers(false);
  });
});

function renderMapMarkers(shouldFit = false) {
  if (!markersLayer) return;
  markersLayer.clearLayers();

  const visible = getVisibleCompanies();
  const filtered = mapStatusFilter === 'all'
    ? visible
    : visible.filter(c => getCompanyStatus(c) === mapStatusFilter);
  const boundsPoints = [[MINERVA_HQ.lat, MINERVA_HQ.lng]];

  // Marcador da Minerva Matriz
  L.marker([MINERVA_HQ.lat, MINERVA_HQ.lng], { icon: createPinIcon('hq', 'M'), zIndexOffset: 200 })
    .addTo(markersLayer)
    .bindPopup(`<strong>${MINERVA_HQ.name}</strong><br/>${MINERVA_HQ.address}`);

  // Marcadores das empresas clientes coloridos por status
  const isLowZoom = map && map.getZoom() < 9;
  const plottedPoints = [[MINERVA_HQ.lat, MINERVA_HQ.lng]];
  let offsetIndex = 0;

  function getVisualCoords(lat, lng) {
    if (!isLowZoom) return [lat, lng];
    let vLat = lat;
    let vLng = lng;
    const isNear = () => plottedPoints.some(([pLat, pLng]) => Math.hypot(vLat - pLat, vLng - pLng) < 0.25);
    let guard = 0;
    while (isNear() && guard < 8) {
      const sign = offsetIndex % 2 === 0 ? 1 : -1;
      const step = Math.floor(offsetIndex / 2) + 1;
      vLat = lat + 0.18 * step * sign;
      vLng = lng - 0.22 * step * sign;
      offsetIndex++;
      guard++;
    }
    plottedPoints.push([vLat, vLng]);
    return [vLat, vLng];
  }

  filtered.forEach(comp => {
    boundsPoints.push([comp.lat, comp.lng]);
    const [markerLat, markerLng] = getVisualCoords(comp.lat, comp.lng);
    const st = getCompanyStatus(comp);
    const initial = comp.name.trim().charAt(0).toUpperCase();
    const zIndexOffset = st === 'critical' ? 1000 : st === 'warning' ? 500 : 0;
    const marker = L.marker([markerLat, markerLng], { icon: createPinIcon(st, initial), zIndexOffset }).addTo(markersLayer);
    marker.bindPopup(`
      <strong>${comp.name}</strong><br/>
      ${comp.city}<br/>
      Status: <strong>${statusLabel(st)}</strong> &bull; Máquinas: ${comp.machines.length}<br/>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
        <button class="btn btn-primary btn-sm" style="width:auto;padding:4px 10px;font-size:0.76rem;" onclick="openCompanyMonitor('${comp.id}')">
          Ver Máquinas
        </button>
        ${!isClient ? `
          <button class="btn btn-secondary btn-sm" style="padding:4px 10px;font-size:0.76rem;" onclick="viewRouteOnMap('${comp.id}')">
            Ver rota no mapa
          </button>
        ` : ''}
      </div>
    `);
  });

  if (shouldFit && boundsPoints.length > 0 && map) {
    map.fitBounds(boundsPoints, { padding: [40, 40], maxZoom: 7 });
  }

  lastMapSignature = visible.map(c => `${c.id}:${getCompanyStatus(c)}`).join('|');

  // Cards de empresas abaixo do mapa
  const container = document.getElementById('company-cards');
  container.innerHTML = filtered.length === 0
    ? '<p style="color:var(--text-muted);font-size:0.9rem;">Nenhuma empresa encontrada com este status.</p>'
    : filtered.map(c => {
        const st = getCompanyStatus(c);
        let compSensors = 0;
        let compCrit = 0;
        c.machines.forEach(m => {
          compSensors += m.sensors.length;
          m.sensors.forEach(s => {
            if (getSensorStatus(s) === 'critical') compCrit++;
          });
        });
        return `
          <div class="company-card" onclick="openCompanyMonitor('${c.id}')">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px;">
              <h4 style="color: var(--blue-dark);">${c.name}</h4>
              <span class="status-badge badge-${st}">${statusLabel(st)}</span>
            </div>
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">${c.city}</div>
            <div class="company-metrics" style="font-size: 0.84rem;">
              <span><strong class="mono-num">${c.machines.length}</strong> ${c.machines.length === 1 ? 'máquina' : 'máquinas'}</span>
              <span>&bull;</span>
              <span><strong class="mono-num">${compSensors}</strong> ${compSensors === 1 ? 'sensor ativo' : 'sensores ativos'}</span>
            </div>
            ${compCrit > 0 || !isClient ? `
              <div class="company-meta-row">
                <div>
                  ${compCrit > 0
                    ? `<span class="status-badge badge-critical"><span class="mono-num">${compCrit}</span> ${compCrit === 1 ? 'alerta crítico' : 'alertas críticos'}</span>`
                    : '<span style="font-size:0.78rem;color:var(--green);font-weight:600;">Sem alertas críticos</span>'}
                </div>
                ${!isClient ? `<button type="button" class="route-chip-btn" onclick="event.stopPropagation();viewRouteOnMap('${c.id}')">Ver Rota</button>` : ''}
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
}

window.openCompanyMonitor = function(companyId) {
  selectedCompanyId = companyId;
  selectedMachineId = null;
  selectedSensorId = null;
  switchTab('tab-monitor');
  renderMonitor();
};

function renderMonitorCompanyPicker() {
  const select = document.getElementById('monitor-company-select');
  if (!select || isClient) return;
  const visible = getVisibleCompanies();
  select.innerHTML = visible.map(c => `<option value="${c.id}" ${c.id === selectedCompanyId ? 'selected' : ''}>${c.name}</option>`).join('');
}

const monitorSelectEl = document.getElementById('monitor-company-select');
if (monitorSelectEl) {
  monitorSelectEl.addEventListener('change', e => {
    selectedCompanyId = e.target.value;
    selectedMachineId = null;
    selectedSensorId = null;
    renderMonitor();
  });
}

const monitorFilterEl = document.getElementById('monitor-status-filter');
if (monitorFilterEl) {
  monitorFilterEl.addEventListener('change', e => {
    monitorStatusFilter = e.target.value;
    if (selectedSensorId) selectedSensorId = null;
    renderMonitor();
  });
}

const monitorSearchEl = document.getElementById('monitor-search');
if (monitorSearchEl) {
  monitorSearchEl.addEventListener('input', e => {
    monitorSearchQuery = e.target.value.trim().toLowerCase();
    if (monitorSearchQuery && selectedSensorId) {
      selectedSensorId = null;
    }
    renderMonitor();
  });
}

// Simular falha ou normalizar sensor (controle para demonstração)
window.toggleSimulateFault = function(compId, maqId, sensId) {
  const comp = companies.find(c => c.id === compId);
  const maq = comp?.machines.find(m => m.id === maqId);
  const sens = maq?.sensors.find(s => s.id === sensId);
  if (!comp || !maq || !sens) return;

  if (!sens.history) sens.history = [sens.value];
  const st = getSensorStatus(sens);
  const isDigital = sens.type.startsWith('NA') || sens.type.startsWith('NF');

  if (st === 'critical') {
    sens.value = isDigital ? 1 : Number(((sens.min + sens.max) / 2).toFixed(1));
    showToast(`Leitura normalizada em ${sens.name} (${maq.name}).`);
  } else {
    sens.value = isDigital ? 0 : Number((sens.crit + Math.max(2, (sens.crit - sens.max) * 0.5)).toFixed(1));
    recordCriticalEvent(comp, maq, sens);
    showToast(`CRÍTICO: ${sens.name} em ${maq.name} (${comp.name}) atingiu ${formatSensorReading(sens)}`);
  }

  sens.history.push(sens.value);
  if (sens.history.length > 20) sens.history.shift();
  updateStats();
  renderMapMarkers(false);
  renderMonitor();
};

// Drill-down de Monitoramento
function getMachineWorstStatus(machine) {
  let worst = 'normal';
  for (const s of machine.sensors) {
    const st = getSensorStatus(s);
    if (st === 'critical') return 'critical';
    if (st === 'warning') worst = 'warning';
  }
  return worst;
}

function sensorMatchesMonitorFilters(machine, sensor) {
  const st = getSensorStatus(sensor);
  if (monitorStatusFilter !== 'all' && st !== monitorStatusFilter) return false;
  if (!monitorSearchQuery) return true;
  const haystack = `${machine.name} ${machine.sector} ${sensor.name} ${sensor.type}`.toLowerCase();
  return haystack.includes(monitorSearchQuery);
}

function machineMatchesMonitorFilters(machine) {
  const worst = getMachineWorstStatus(machine);
  const statusOk = monitorStatusFilter === 'all'
    || worst === monitorStatusFilter
    || machine.sensors.some(s => getSensorStatus(s) === monitorStatusFilter);
  if (!statusOk) return false;
  if (!monitorSearchQuery) return true;
  const machineMatch = `${machine.name} ${machine.sector}`.toLowerCase().includes(monitorSearchQuery);
  if (machineMatch) return true;
  return machine.sensors.some(s => `${s.name} ${s.type}`.toLowerCase().includes(monitorSearchQuery));
}

function renderPlantSummaryStrip(company) {
  const stripEl = document.getElementById('plant-summary-strip');
  if (!stripEl) return;
  if (!company) {
    stripEl.style.display = 'none';
    return;
  }
  stripEl.style.display = 'flex';
  const sectors = [...new Set(company.machines.map(m => m.sector))];
  const totalSensors = company.machines.reduce((acc, m) => acc + m.sensors.length, 0);
  const compSt = getCompanyStatus(company);
  stripEl.innerHTML = `
    <div class="plant-summary-items">
      <span>Unidade: <strong style="color:var(--blue-dark);">${company.city}</strong></span>
      <span>&bull;</span>
      <span>Máquinas: <strong class="mono-num" style="color:var(--blue-dark);">${company.machines.length}</strong></span>
      <span>&bull;</span>
      <span>Sensores: <strong class="mono-num" style="color:var(--blue-dark);">${totalSensors}</strong></span>
      <span>&bull;</span>
      <span>Setores: <strong style="color:var(--blue-dark);">${sectors.length ? sectors.join(', ') : '—'}</strong></span>
    </div>
    <span class="status-badge badge-${compSt}">Planta: ${statusLabel(compSt)}</span>
  `;
}

function renderMonitor() {
  const visible = getVisibleCompanies();
  const company = visible.find(c => c.id === selectedCompanyId) || visible[0];
  if (!company) {
    renderPlantSummaryStrip(null);
    document.getElementById('monitor-content').innerHTML = '<p>Nenhuma empresa cadastrada.</p>';
    renderCriticalEventsLog();
    return;
  }
  selectedCompanyId = company.id;
  renderMonitorCompanyPicker();
  renderPlantSummaryStrip(company);
  renderCriticalEventsLog();

  const bc = document.getElementById('monitor-breadcrumb');
  const content = document.getElementById('monitor-content');

  // Nível 3: Detalhe direto do Sensor
  if (selectedMachineId && selectedSensorId) {
    const machine = company.machines.find(m => m.id === selectedMachineId);
    const sensor = machine?.sensors.find(s => s.id === selectedSensorId);
    if (sensor) {
      const st = getSensorStatus(sensor);
      const isDigital = sensor.type.startsWith('NA') || sensor.type.startsWith('NF');
      bc.innerHTML = `
        <button onclick="selectedMachineId=null;selectedSensorId=null;renderMonitor()">${company.name}</button> /
        <button onclick="selectedSensorId=null;renderMonitor()">${machine.name}</button> /
        <span>${sensor.name}</span>
      `;
      content.innerHTML = `
        <div class="card-title">
          <span>${sensor.name} (${sensor.type})</span>
          <span id="sensor-live-badge" class="status-badge badge-${st}">${statusLabel(st)}</span>
        </div>
        <p style="color: var(--text-muted); margin-bottom: 16px;">
          Empresa: <strong>${company.name}</strong> &bull; Setor: <strong>${machine.sector}</strong>
        </p>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="label">Leitura Atual (Tempo Real)</div>
            <div id="sensor-live-value" class="value">${formatSensorReading(sensor)}</div>
          </div>
          <div class="stat-card">
            <div class="label">Faixa Normal</div>
            <div class="value" style="font-size: 1.3rem;">${isDigital ? 'Normal (1)' : `${sensor.min} – ${sensor.max} ${sensor.unit}`}</div>
          </div>
          <div class="stat-card">
            <div class="label">Limite Crítico</div>
            <div class="value" style="font-size: 1.3rem; color: var(--red);">${isDigital ? 'Falha (0)' : `${sensor.crit} ${sensor.unit}`}</div>
          </div>
        </div>
        ${st === 'critical' ? '<div class="critical-alert">Leitura fora da faixa segura. Recomenda-se inspeção imediata ou abertura de OS.</div>' : ''}
        <div class="sensor-actions">
          <button class="btn btn-danger btn-sm" onclick="openTicket('${company.id}','${machine.id}','${sensor.id}')">
            Abrir Ordem de Serviço (OS)
          </button>
          <button class="btn btn-secondary btn-sm" onclick="toggleSimulateFault('${company.id}','${machine.id}','${sensor.id}')">
            ${st === 'critical' ? 'Normalizar Leitura' : 'Simular Falha'}
          </button>
        </div>
        <div class="chart-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong style="color: var(--blue-dark); font-size: 0.92rem;">Histórico de Leituras (Tempo Real)</strong>
            <span style="font-size: 0.78rem; color: var(--text-muted);">${isDigital ? 'Linha tracejada vermelha = falha (0)' : 'Pontilhada amarela = atenção &bull; Tracejada vermelha = crítico'}</span>
          </div>
          <canvas id="sensor-chart" width="680" height="210" style="width: 100%; height: 210px; margin-top: 10px;"></canvas>
          <div id="sensor-chart-stats" class="chart-stats-bar"></div>
        </div>
      `;
      drawSensorChart(sensor);
      return;
    }
  }

  // Nível 2: Sensores da Máquina
  if (selectedMachineId) {
    const machine = company.machines.find(m => m.id === selectedMachineId);
    if (machine) {
      const filteredSensors = machine.sensors.filter(s => sensorMatchesMonitorFilters(machine, s));
      bc.innerHTML = `
        <button onclick="selectedMachineId=null;renderMonitor()">${company.name}</button> /
        <span>${machine.name}</span>
      `;
      content.innerHTML = `
        <div class="card-title">
          <span>${machine.name} — Setor: ${machine.sector}</span>
        </div>
        ${filteredSensors.length === 0
          ? '<p style="color:var(--text-muted);font-size:0.9rem;">Nenhum sensor corresponde aos filtros aplicados.</p>'
          : `<div class="sensor-grid">
              ${filteredSensors.map(s => {
                const st = getSensorStatus(s);
                return `
                  <div class="sensor-card status-${st}" onclick="selectedSensorId='${s.id}';renderMonitor()">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:8px;">
                      <strong>${s.name}</strong>
                      <span class="status-badge badge-${st}">${statusLabel(st)}</span>
                    </div>
                    <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:8px;">Tipo: ${s.type}</div>
                    <div class="sensor-reading" style="font-size:1.5rem;font-weight:700;color:var(--blue-dark);">${formatSensorReading(s)}</div>
                    ${st === 'critical' ? '<div class="critical-alert">Falha crítica — verificar máquina</div>' : ''}
                  </div>
                `;
              }).join('')}
            </div>`
        }
      `;
      return;
    }
  }

  // Nível 1: Máquinas da Empresa
  const filteredMachines = company.machines.filter(m => machineMatchesMonitorFilters(m));
  bc.innerHTML = `<span>${company.name} (${company.city})</span>`;
  content.innerHTML = `
    <div class="card-title">Máquinas Monitoradas em ${company.name}</div>
    ${company.machines.length === 0
      ? '<p>Nenhuma máquina cadastrada para esta empresa.</p>'
      : filteredMachines.length === 0
        ? '<p style="color:var(--text-muted);font-size:0.9rem;">Nenhuma máquina ou sensor encontrado para a busca/filtro atual.</p>'
        : `
          <div class="company-list-grid">
            ${filteredMachines.map(m => {
              const worst = getMachineWorstStatus(m);
              const badgeHtml = worst === 'critical'
                ? '<span class="status-badge badge-critical">Crítico</span>'
                : worst === 'warning'
                  ? '<span class="status-badge badge-warning">Atenção</span>'
                  : '<span class="status-badge badge-normal">Operando</span>';
              return `
                <div class="company-card" onclick="selectedMachineId='${m.id}';renderMonitor()">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                    <h4 style="color:var(--blue-dark);">${m.name}</h4>
                    ${badgeHtml}
                  </div>
                  <div style="font-size:0.85rem;color:var(--text-muted);margin:6px 0;">Setor: ${m.sector}</div>
                  <div style="font-size:0.85rem;"><strong class="mono-num">${m.sensors.length}</strong> sensores ativos</div>
                </div>
              `;
            }).join('')}
          </div>
        `}
  `;
}

// Simulação em tempo real dos sensores
setInterval(() => {
  if (simulationPaused) return;
  companies.forEach(c => {
    c.machines.forEach(m => {
      m.sensors.forEach(s => {
        if (!s.history) s.history = [s.value];
        if (!s.type.startsWith('NA') && !s.type.startsWith('NF')) {
          const prevStatus = getSensorStatus(s);
          const delta = (Math.random() - 0.48) * (s.max - s.min) * 0.06;
          s.value = Number(Math.max(0, s.value + delta).toFixed(1));
          const newStatus = getSensorStatus(s);
          if (prevStatus !== 'critical' && newStatus === 'critical') {
            recordCriticalEvent(c, m, s);
            const isVisibleToUser = !isClient || c.id === session.companyId;
            if (isVisibleToUser) {
              showToast(`CRÍTICO: ${s.name} em ${m.name} (${c.name}) atingiu ${formatSensorReading(s)}`);
            }
          }
        }
        s.history.push(s.value);
        if (s.history.length > 20) s.history.shift();
      });
    });
  });
  updateLiveClock();
  updateStats();

  const currentSig = getVisibleCompanies().map(c => `${c.id}:${getCompanyStatus(c)}`).join('|');
  if (currentSig !== lastMapSignature) {
    renderMapMarkers(false);
  }

  if (document.getElementById('tab-monitor').classList.contains('active')) {
    const liveValEl = document.getElementById('sensor-live-value');
    const liveBadgeEl = document.getElementById('sensor-live-badge');
    if (selectedMachineId && selectedSensorId && liveValEl && liveBadgeEl) {
      const comp = getVisibleCompanies().find(c => c.id === selectedCompanyId);
      const maq = comp?.machines.find(m => m.id === selectedMachineId);
      const sens = maq?.sensors.find(s => s.id === selectedSensorId);
      if (sens) {
        const st = getSensorStatus(sens);
        liveValEl.textContent = formatSensorReading(sens);
        liveBadgeEl.className = `status-badge badge-${st}`;
        liveBadgeEl.textContent = statusLabel(st);
        renderPlantSummaryStrip(comp);
        drawSensorChart(sens);
        return;
      }
    }
    renderMonitor();
  }
}, 2500);

// Logística & Distância (Haversine + fator rodoviário)
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function renderLogisticsOptions() {
  const select = document.getElementById('log-company');
  select.innerHTML = companies.map(c => `<option value="${c.id}">${c.name} (${c.city})</option>`).join('');
  calculateLogistics();
}

function calculateLogistics() {
  const compId = document.getElementById('log-company').value;
  const fuel = document.getElementById('log-fuel').value;
  const priceInput = parseFloat(document.getElementById('log-price').value);
  const pricePerLiter = isNaN(priceInput) || priceInput <= 0 ? (fuel === 'gasoline' ? 6.19 : 4.19) : priceInput;
  const comp = companies.find(c => c.id === compId);
  if (!comp) return;

  const straightKm = haversineKm(MINERVA_HQ.lat, MINERVA_HQ.lng, comp.lat, comp.lng);
  const roadKm = Math.max(5, straightKm * 1.22);
  const isUrban = roadKm < 35;
  const avgSpeed = isUrban ? 35 : 80;
  const hours = roadKm / avgSpeed;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);

  const kmPerLiter = isUrban ? VEHICLE_SPECS.urban[fuel] : VEHICLE_SPECS.highway[fuel];
  const litersOneWay = roadKm / kmPerLiter;
  const litersRoundTrip = litersOneWay * 2;
  const costOneWay = litersOneWay * pricePerLiter;
  const costRoundTrip = litersRoundTrip * pricePerLiter;
  const fmtBRL = val => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  document.getElementById('logistics-result').innerHTML = `
    <div class="stat-card stat-accent-navy">
      <div class="label">Distância Estimada (Ida)</div>
      <div class="value">${roadKm.toFixed(1)} km</div>
      <div class="stat-sub">Ida e volta: <span class="mono-num">${(roadKm * 2).toFixed(1)} km</span></div>
    </div>
    <div class="stat-card stat-accent-blue">
      <div class="label">Tempo Estimado (Ida)</div>
      <div class="value">${h}h ${m}min</div>
      <div class="stat-sub">Trecho ${isUrban ? 'urbano' : 'rodoviário'} (<span class="mono-num">${kmPerLiter.toFixed(2)} km/l</span>)</div>
    </div>
    <div class="stat-card stat-accent-green">
      <div class="label">Consumo (${fuel === 'gasoline' ? 'Gasolina' : 'Etanol'})</div>
      <div class="value">${litersOneWay.toFixed(2)} L</div>
      <div class="stat-sub">Ida e volta: <span class="mono-num">${litersRoundTrip.toFixed(2)} L</span></div>
    </div>
    <div class="stat-card stat-accent-red">
      <div class="label">Custo Estimado (Ida e Volta)</div>
      <div class="value">${fmtBRL(costRoundTrip)}</div>
      <div class="stat-sub">Somente ida: <span class="mono-num">${fmtBRL(costOneWay)}</span></div>
    </div>
  `;
  renderFuelComparator(roadKm, isUrban);
  drawLogisticsRoute(comp.id, fuel);
}

function renderFuelComparator(roadKm, isUrban) {
  const cardsEl = document.getElementById('fuel-comp-cards');
  const winnerEl = document.getElementById('fuel-comp-winner');
  if (!cardsEl) return;

  const gasInput = parseFloat(document.getElementById('comp-gas-price')?.value);
  const ethInput = parseFloat(document.getElementById('comp-eth-price')?.value);
  const gasPrice = isNaN(gasInput) || gasInput <= 0 ? 6.19 : gasInput;
  const ethPrice = isNaN(ethInput) || ethInput <= 0 ? 4.19 : ethInput;

  const roundKm = roadKm * 2;
  const kmLGas = isUrban ? VEHICLE_SPECS.urban.gasoline : VEHICLE_SPECS.highway.gasoline;
  const kmLEth = isUrban ? VEHICLE_SPECS.urban.ethanol : VEHICLE_SPECS.highway.ethanol;

  const litersGas = roundKm / kmLGas;
  const litersEth = roundKm / kmLEth;
  const costGas = litersGas * gasPrice;
  const costEth = litersEth * ethPrice;
  const savings = Math.abs(costGas - costEth);
  const gasWins = costGas <= costEth;
  const fmtBRL = val => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  if (winnerEl) {
    winnerEl.textContent = `${gasWins ? 'Gasolina' : 'Etanol'} economiza ${fmtBRL(savings)}`;
  }

  cardsEl.innerHTML = `
    <div class="fuel-option-card ${gasWins ? 'winner' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <strong style="color:var(--blue-dark);">Gasolina</strong>
        ${gasWins ? '<span class="status-badge badge-normal">Mais vantajosa</span>' : ''}
      </div>
      <div class="mono-num" style="font-size:1.45rem;font-weight:700;color:var(--blue-dark);">${fmtBRL(costGas)}</div>
      <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">
        Ida e volta: <strong class="mono-num">${litersGas.toFixed(2)} L</strong> &bull; Rendimento: <span class="mono-num">${kmLGas.toFixed(2)} km/l</span>
      </div>
      ${gasWins ? `<div style="font-size:0.78rem;color:var(--green);font-weight:600;margin-top:6px;">Economia estimada de <span class="mono-num">${fmtBRL(savings)}</span> na viagem</div>` : ''}
    </div>
    <div class="fuel-option-card ${!gasWins ? 'winner' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <strong style="color:var(--blue-dark);">Etanol</strong>
        ${!gasWins ? '<span class="status-badge badge-normal">Mais vantajoso</span>' : ''}
      </div>
      <div class="mono-num" style="font-size:1.45rem;font-weight:700;color:var(--blue-dark);">${fmtBRL(costEth)}</div>
      <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">
        Ida e volta: <strong class="mono-num">${litersEth.toFixed(2)} L</strong> &bull; Rendimento: <span class="mono-num">${kmLEth.toFixed(2)} km/l</span>
      </div>
      ${!gasWins ? `<div style="font-size:0.78rem;color:var(--green);font-weight:600;margin-top:6px;">Economia estimada de <span class="mono-num">${fmtBRL(savings)}</span> na viagem</div>` : ''}
    </div>
  `;
}

document.getElementById('comp-gas-price')?.addEventListener('input', calculateLogistics);
document.getElementById('comp-eth-price')?.addEventListener('input', calculateLogistics);

document.getElementById('log-company').addEventListener('change', calculateLogistics);
document.getElementById('log-fuel').addEventListener('change', e => {
  document.getElementById('log-price').value = e.target.value === 'gasoline' ? '6.19' : '4.19';
  calculateLogistics();
});
document.getElementById('log-price').addEventListener('input', calculateLogistics);

// CRUD de Empresas com validação clara
function renderCrudTable() {
  const tbody = document.getElementById('crud-table-body');
  tbody.innerHTML = companies.map(c => {
    const safeName = escHtml(c.name);
    const safeCity = escHtml(c.city);
    const safeId = escHtml(c.id);
    return `
    <tr>
      <td><strong>${safeName}</strong></td>
      <td>${safeCity}</td>
      <td>${c.machines.length}</td>
      <td style="display:flex;gap:6px;">
        <button class="btn btn-secondary btn-sm" aria-label="Editar ${safeName}" onclick="editCompany('${safeId}')">Editar</button>
        <button class="btn btn-danger btn-sm" aria-label="Excluir ${safeName}" onclick="deleteCompany('${safeId}')">Excluir</button>
      </td>
    </tr>
  `;
  }).join('');
}

document.getElementById('crud-form').addEventListener('submit', e => {
  e.preventDefault();
  const errEl = document.getElementById('crud-error');
  errEl.style.display = 'none';

  const id = document.getElementById('crud-id').value;
  const name = document.getElementById('crud-name').value.trim();
  const city = document.getElementById('crud-city').value.trim();
  const lat = parseFloat(document.getElementById('crud-lat').value);
  const lng = parseFloat(document.getElementById('crud-lng').value);

  if (name.length < 3) {
    errEl.textContent = 'Informe o nome da empresa com pelo menos 3 caracteres.';
    errEl.style.display = 'block';
    return;
  }
  if (city.length < 3) {
    errEl.textContent = 'Informe a cidade e o estado (ex.: Joinville - SC).';
    errEl.style.display = 'block';
    return;
  }
  if (isNaN(lat) || lat < -35 || lat > 6 || isNaN(lng) || lng < -75 || lng > -32) {
    errEl.textContent = 'Coordenadas inválidas para o Brasil. Use valores como Latitude -23.55 e Longitude -46.63.';
    errEl.style.display = 'block';
    return;
  }

  if (id) {
    const comp = companies.find(c => c.id === id);
    if (comp) {
      comp.name = name;
      comp.city = city;
      comp.lat = lat;
      comp.lng = lng;
    }
    showToast(`Empresa "${name}" atualizada.`);
  } else {
    companies.push({
      id: 'comp-' + Date.now(),
      name,
      city,
      lat,
      lng,
      machines: [
        {
          id: 'maq-' + Date.now(),
          name: 'Máquina Padrão M-01',
          sector: 'Produção',
          sensors: [
            { id: 's-' + Date.now(), name: 'Sensor Temperatura', type: 'Temperatura', unit: '°C', value: 62.0, min: 25, max: 80, crit: 90 }
          ]
        }
      ]
    });
    showToast(`Empresa "${name}" cadastrada.`);
  }

  saveCompanies(companies);
  resetCrudForm();
  refreshAll(true);
});

window.editCompany = function(id) {
  const comp = companies.find(c => c.id === id);
  if (!comp) return;
  document.getElementById('crud-error').style.display = 'none';
  document.getElementById('crud-id').value = comp.id;
  document.getElementById('crud-name').value = comp.name;
  document.getElementById('crud-city').value = comp.city;
  document.getElementById('crud-lat').value = comp.lat;
  document.getElementById('crud-lng').value = comp.lng;
  document.getElementById('crud-form-title').textContent = 'Editar Empresa';
  document.getElementById('crud-cancel').style.display = 'inline-flex';
};

window.deleteCompany = function(id) {
  if (!confirm('Deseja realmente excluir esta empresa?')) return;
  const comp = companies.find(c => c.id === id);
  companies = companies.filter(c => c.id !== id);
  saveCompanies(companies);
  if (comp) showToast(`Empresa "${comp.name}" excluída.`);
  refreshAll(true);
};

window.restoreDemoData = function() {
  if (isClient) return;
  if (!confirm('Deseja restaurar as empresas originais de demonstração e limpar as Ordens de Serviço de teste?')) return;
  localStorage.removeItem('minerva_companies_v1');
  companies = typeof DEFAULT_COMPANIES !== 'undefined'
    ? JSON.parse(JSON.stringify(DEFAULT_COMPANIES))
    : loadCompanies();
  saveCompanies(companies);
  localStorage.removeItem(TICKETS_KEY);
  criticalEventsLog.length = 0;
  seedInitialCriticalEvents();
  selectedCompanyId = getVisibleCompanies()[0]?.id || null;
  selectedMachineId = null;
  selectedSensorId = null;
  if (routeLayer) routeLayer.clearLayers();
  resetCrudForm();
  refreshAll(true);
  showToast('Dados de demonstração restaurados com sucesso.');
};

function resetCrudForm() {
  document.getElementById('crud-form').reset();
  document.getElementById('crud-id').value = '';
  document.getElementById('crud-error').style.display = 'none';
  document.getElementById('crud-form-title').textContent = 'Cadastrar Nova Empresa';
  document.getElementById('crud-cancel').style.display = 'none';
}

document.getElementById('crud-cancel').addEventListener('click', resetCrudForm);

function refreshAll(fitMap = false) {
  updateStats();
  renderMapMarkers(fitMap);
  renderMonitor();
  renderLogisticsOptions();
  renderCrudTable();
  renderTickets();
}

// Gráfico Canvas industrial com faixa normal, limite crítico tracejado e ponto atual
function drawSensorChart(sensor) {
  const canvas = document.getElementById('sensor-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const data = sensor.history && sensor.history.length ? sensor.history : [sensor.value];
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const isDigital = sensor.type.startsWith('NA') || sensor.type.startsWith('NF');
  const padL = 54;
  const padR = 24;
  const padT = 18;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const minVal = isDigital ? -0.2 : Math.min(...data, sensor.min) * 0.92;
  const maxVal = isDigital ? 1.25 : Math.max(...data, sensor.crit) * 1.06;
  const range = maxVal - minVal || 1;
  const yOf = val => padT + plotH - ((val - minVal) / range) * plotH;

  // Faixa normal sombreada (verde suave)
  if (!isDigital) {
    const yTop = yOf(sensor.max);
    const yBot = yOf(sensor.min);
    ctx.fillStyle = 'rgba(22, 163, 74, 0.08)';
    ctx.fillRect(padL, yTop, plotW, Math.max(2, yBot - yTop));
  }

  // Grade horizontal e rótulos do eixo Y
  ctx.font = '11px "JetBrains Mono", "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  const ticks = isDigital ? [0, 1] : [minVal, (minVal + maxVal) / 2, maxVal];
  ticks.forEach(t => {
    const y = yOf(t);
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    const label = isDigital ? (t === 1 ? 'Normal' : 'Falha') : `${t.toFixed(0)} ${sensor.unit}`;
    ctx.fillText(label, 6, y + 4);
  });

  // Linha amarela pontilhada do limite de atenção (sensor.max)
  if (!isDigital) {
    const warnY = yOf(sensor.max);
    ctx.save();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, warnY);
    ctx.lineTo(w - padR, warnY);
    ctx.stroke();
    ctx.fillStyle = '#b45309';
    ctx.font = '600 10.5px "Inter", "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`Atenção: ${sensor.max} ${sensor.unit}`, w - padR - 4, Math.min(padT + plotH - 4, warnY + 13));
    ctx.restore();
  }

  // Linha vermelha tracejada do limite crítico
  const critY = yOf(isDigital ? 0 : sensor.crit);
  ctx.save();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(padL, critY);
  ctx.lineTo(w - padR, critY);
  ctx.stroke();
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 11px "Inter", "Segoe UI", system-ui, sans-serif';
  const critText = isDigital ? 'Falha (0)' : `Crítico: ${sensor.crit} ${sensor.unit}`;
  ctx.fillText(critText, padL + 6, Math.max(14, critY - 5));
  ctx.restore();

  // Cor principal conforme status atual
  const st = getSensorStatus(sensor);
  const lineColor = st === 'critical' ? '#dc2626' : st === 'warning' ? '#ca8a04' : '#1e3a8a';
  const fillTop = st === 'critical' ? 'rgba(220, 38, 38, 0.18)' : st === 'warning' ? 'rgba(202, 138, 4, 0.18)' : 'rgba(30, 58, 138, 0.16)';

  const points = data.map((val, i) => ({
    x: padL + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW),
    y: yOf(val)
  }));

  // Área preenchida abaixo da curva
  if (points.length > 1) {
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(points[0].x, padT + plotH);
    points.forEach(pt => ctx.lineTo(pt.x, pt.y));
    ctx.lineTo(points[points.length - 1].x, padT + plotH);
    ctx.closePath();
    ctx.fill();
  }

  // Linha da série
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.stroke();

  // Ponto destacado da leitura atual
  const last = points[points.length - 1];
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(last.x, last.y, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Estatísticas da janela atual abaixo do gráfico
  const statsEl = document.getElementById('sensor-chart-stats');
  if (statsEl && data.length > 0) {
    const minD = Math.min(...data);
    const maxD = Math.max(...data);
    const avgD = data.reduce((acc, v) => acc + v, 0) / data.length;
    const fmt = val => isDigital ? (val >= 0.5 ? `${val.toFixed(2)}` : `${val.toFixed(2)}`) : `${val.toFixed(1)} ${sensor.unit}`;
    statsEl.innerHTML = `
      <span>Janela (${data.length} ${data.length === 1 ? 'amostra' : 'amostras'})</span>
      <div style="display:flex;gap:16px;flex-wrap:wrap;">
        <span>Mínimo: <strong class="mono-num" style="color:var(--blue-dark);">${isDigital ? (minD === 1 ? 'Normal (1)' : 'Falha (0)') : fmt(minD)}</strong></span>
        <span>Médio: <strong class="mono-num" style="color:var(--blue-dark);">${isDigital ? `${(avgD * 100).toFixed(0)}% ativo` : fmt(avgD)}</strong></span>
        <span>Máximo: <strong class="mono-num" style="color:var(--blue-dark);">${isDigital ? (maxD === 1 ? 'Normal (1)' : 'Falha (0)') : fmt(maxD)}</strong></span>
      </div>
    `;
  }
}

// Notificações (máximo 3 simultâneas)
function showToast(msg) {
  const container = document.getElementById('toast-container');
  while (container.children.length >= 3) {
    container.firstElementChild.remove();
  }
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'alert');
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

// Ordens de Serviço (Chamados)
const ticketsSearchEl = document.getElementById('tickets-search');
if (ticketsSearchEl) {
  ticketsSearchEl.addEventListener('input', e => {
    ticketsSearchQuery = e.target.value.trim().toLowerCase();
    renderTickets();
  });
}

window.openTicket = function(compId, maqId, sensId) {
  const comp = companies.find(c => c.id === compId);
  const maq = comp?.machines.find(m => m.id === maqId);
  const sens = maq?.sensors.find(s => s.id === sensId);
  if (!comp || !maq || !sens) return;

  const tickets = loadTickets();
  const duplicate = tickets.find(t =>
    (t.status === 'Aberta' || t.status === 'Em Deslocamento') &&
    t.company === comp.name &&
    t.machine === maq.name &&
    (t.sensorId ? t.sensorId === sens.id : (t.sensor || '').startsWith(sens.name))
  );
  if (duplicate) {
    showToast(`Já existe a ${duplicate.id} (${duplicate.status}) para o sensor "${sens.name}" em ${maq.name}.`);
    switchTab('tab-tickets');
    return;
  }

  const roadKm = Math.max(5, haversineKm(MINERVA_HQ.lat, MINERVA_HQ.lng, comp.lat, comp.lng) * 1.22);
  const kmPerL = roadKm < 35 ? VEHICLE_SPECS.urban.gasoline : VEHICLE_SPECS.highway.gasoline;
  const liters = (roadKm / kmPerL).toFixed(2);

  tickets.unshift({
    id: 'OS-' + String(Date.now()).slice(-4),
    company: comp.name,
    machine: maq.name,
    sensorId: sens.id,
    sensor: `${sens.name} (${formatSensorReading(sens)})`,
    route: `${roadKm.toFixed(1)} km | ${liters} L Gasolina`,
    status: 'Aberta'
  });
  saveTickets(tickets);
  renderTickets();
  switchTab('tab-tickets');
};

window.moveTicket = function(id, nextStatus) {
  const tickets = loadTickets();
  const t = tickets.find(x => x.id === id);
  if (t) t.status = nextStatus;
  saveTickets(tickets);
  renderTickets();
};

window.clearResolvedTickets = function() {
  saveTickets(loadTickets().filter(t => t.status !== 'Resolvida'));
  renderTickets();
};

function renderTickets() {
  const tbody = document.getElementById('tickets-table-body');
  const board = document.getElementById('kanban-board');
  if (!tbody) return;
  let tickets = loadTickets();
  if (isClient) {
    const visibleNames = getVisibleCompanies().map(c => c.name);
    tickets = tickets.filter(t => visibleNames.includes(t.company));
  }
  if (ticketsSearchQuery) {
    tickets = tickets.filter(t =>
      `${t.id} ${t.company} ${t.machine} ${t.sensor}`.toLowerCase().includes(ticketsSearchQuery)
    );
  }

  if (board) {
    const cols = [
      { key: 'Aberta', cls: 'kanban-col-open' },
      { key: 'Em Deslocamento', cls: 'kanban-col-transit' },
      { key: 'Resolvida', cls: 'kanban-col-resolved' }
    ];
    board.innerHTML = cols.map(({ key, cls }) => {
      const items = tickets.filter(t => t.status === key);
      return `
        <div class="kanban-col ${cls}">
          <h4><span>${escHtml(key)}</span><span class="kanban-count">${items.length}</span></h4>
          ${items.length === 0 ? '<div style="color:var(--text-muted);font-size:0.82rem;">Nenhum chamado</div>' : items.map(t => `
            <div class="kanban-item">
              <strong><span class="mono-num">${escHtml(t.id)}</span> — ${escHtml(t.company)}</strong>
              <div style="color:var(--text-muted);margin:4px 0;">${escHtml(t.machine)} &bull; ${escHtml(t.sensor)}</div>
              <div class="kanban-route" style="font-size:0.76rem;color:var(--blue-primary);margin-bottom:8px;">${escHtml(t.route)}</div>
              ${!isClient && key === 'Aberta' ? `<button class="btn btn-secondary btn-sm" onclick="moveTicket('${escHtml(t.id)}','Em Deslocamento')">Despachar Equipe</button>` : ''}
              ${!isClient && key === 'Em Deslocamento' ? `<button class="btn btn-primary btn-sm" style="width:auto;" onclick="moveTicket('${escHtml(t.id)}','Resolvida')">Concluir OS</button>` : ''}
            </div>
          `).join('')}
        </div>
      `;
    }).join('');
  }

  tbody.innerHTML = tickets.length === 0
    ? '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);">Nenhuma Ordem de Serviço aberta.</td></tr>'
    : tickets.map(t => `
      <tr>
        <td class="mono-num"><strong>${escHtml(t.id)}</strong></td>
        <td>${escHtml(t.company)}<br/><small style="color:var(--text-muted);">${escHtml(t.machine)}</small></td>
        <td>${escHtml(t.sensor)}</td>
        <td class="mono-num">${escHtml(t.route)}</td>
        <td><span class="status-badge ${t.status === 'Aberta' ? 'badge-critical' : t.status === 'Em Deslocamento' ? 'badge-warning' : 'badge-normal'}">${escHtml(t.status)}</span></td>
        <td>${!isClient && t.status !== 'Resolvida' ? `<button class="btn btn-secondary btn-sm" onclick="moveTicket('${escHtml(t.id)}','Resolvida')">Resolver</button>` : '—'}</td>
      </tr>
    `).join('');
}

// Notion Sync Helpers
window.saveNotionConfig = function() {
  const id = document.getElementById('notion-db-id').value.trim();
  localStorage.setItem('minerva_notion_db', id);
  document.getElementById('notion-status').textContent = 'ID do Notion salvo com sucesso!';
};

window.exportNotionCSV = function() {
  const rows = [['Empresa', 'Cidade', 'Maquina', 'Setor', 'Sensor', 'Tipo', 'Valor', 'Unidade']];
  companies.forEach(c => c.machines.forEach(m => m.sensors.forEach(s => {
    rows.push([c.name, c.city, m.name, m.sector, s.name, s.type, s.value, s.unit]);
  })));
  const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'minerva_notion_export.csv';
  a.click();
  document.getElementById('notion-status').textContent = 'CSV exportado! Importe diretamente no Notion.';
};

window.exportNotionJSON = function() {
  navigator.clipboard.writeText(JSON.stringify(companies, null, 2));
  document.getElementById('notion-status').textContent = 'JSON copiado para a área de transferência!';
};

// Inicialização
seedInitialCriticalEvents();
updateLiveClock();
initMap();
refreshAll(true);
