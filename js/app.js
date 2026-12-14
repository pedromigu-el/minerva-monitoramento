// Verificar sessão
const sessionRaw = localStorage.getItem('minerva_session');
if (!sessionRaw) {
  window.location.href = 'index.html';
}
let session;
try {
  session = JSON.parse(sessionRaw);
} catch {
  localStorage.removeItem('minerva_session');
  window.location.href = 'index.html';
  throw new Error('Sessão de demonstração inválida.');
}
if (!session || !['minerva', 'client'].includes(session.role)) {
  localStorage.removeItem('minerva_session');
  window.location.href = 'index.html';
  throw new Error('Perfil de demonstração inválido.');
}
// Este painel é estático: a sessão no navegador serve somente para demonstração.
// Ela não oferece autenticação nem isolamento multiempresa para produção.
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}
document.getElementById('user-greeting').textContent = `Olá, ${session.name}`;
const isClient = session.role !== 'minerva';
const roleBadge = document.getElementById('role-badge');
if (isClient) {
  roleBadge.textContent = 'Cliente';
  roleBadge.className = 'status-badge badge-warning';
  document.getElementById('nav-logistics').style.display = 'none';
  document.getElementById('nav-crud').style.display = 'none';
  document.getElementById('nav-notion').style.display = 'none';
}

document.getElementById('logout-btn').addEventListener('click', () => {
  localStorage.removeItem('minerva_session');
  window.location.href = 'index.html';
});

let companies = loadCompanies();
function getVisibleCompanies() {
  if (isClient) {
    return session.companyId ? companies.filter(c => c.id === session.companyId) : [];
  }
  return companies;
}
let selectedCompanyId = getVisibleCompanies()[0]?.id || null;
let selectedMachineId = null;
let selectedSensorId = null;
let map = null;
let markersLayer = null;
let notifCount = 0;
const TICKETS_KEY = 'minerva_tickets';
const lastReading = document.getElementById('last-reading');
function updateLiveClock() { if (lastReading) lastReading.textContent = new Date().toLocaleTimeString('pt-BR'); }
setInterval(updateLiveClock, 1000); updateLiveClock();

function loadTickets() {
  return JSON.parse(localStorage.getItem(TICKETS_KEY) || '[]');
}
function getVisibleTickets() {
  const tickets = loadTickets();
  if (!isClient) return tickets;
  const visibleIds = new Set(getVisibleCompanies().map(company => company.id));
  return tickets.filter(ticket => visibleIds.has(ticket.companyId));
}
function saveTickets(tickets) {
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
}

// Navegação por abas
function switchTab(tabId) {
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

function statusLabel(status) {
  if (status === 'critical') return 'Criticidade';
  if (status === 'warning') return 'Ponto de Atenção';
  return 'Normal';
}

// Atualizar estatísticas globais
function updateStats() {
  let machineCount = 0;
  let sensorCount = 0;
  let criticalCount = 0;

  getVisibleCompanies().forEach(c => {
    machineCount += c.machines.length;
    c.machines.forEach(m => {
      sensorCount += m.sensors.length;
      m.sensors.forEach(s => {
        if (getSensorStatus(s) === 'critical') criticalCount++;
      });
    });
  });

  document.getElementById('stat-companies').textContent = getVisibleCompanies().length;
  document.getElementById('stat-machines').textContent = machineCount;
  document.getElementById('stat-sensors').textContent = sensorCount;
  document.getElementById('stat-critical').textContent = criticalCount;
}

// Mapa do Brasil (Leaflet)
function initMap() {
  map = L.map('brazil-map').setView([-15.78, -47.92], 4);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);
  renderMapMarkers();
}

function renderMapMarkers() {
  if (!markersLayer) return;
  markersLayer.clearLayers();

  // Marcador da Minerva Matriz
  L.marker([MINERVA_HQ.lat, MINERVA_HQ.lng], { icon: L.divIcon({ className: 'map-pin hq-pin', html: 'M', iconSize: [32, 32], iconAnchor: [16, 16] }) })
    .addTo(markersLayer)
    .bindPopup(`<strong>${escapeHTML(MINERVA_HQ.name)}</strong><br/>${escapeHTML(MINERVA_HQ.address)}`);

  // Marcadores das empresas clientes
  getVisibleCompanies().forEach(comp => {
    const worst = comp.machines.flatMap(m => m.sensors).map(getSensorStatus);
    const status = worst.includes('critical') ? 'critical' : worst.includes('warning') ? 'warning' : 'normal';
    const marker = L.marker([comp.lat, comp.lng], { icon: L.divIcon({ className: `map-pin ${status}-pin`, html: '●', iconSize: [28, 28], iconAnchor: [14, 14] }) }).addTo(markersLayer);
    marker.bindPopup(`
      <strong>${escapeHTML(comp.name)}</strong><br/>
      ${escapeHTML(comp.city)}<br/>
      Máquinas: ${comp.machines.length}<br/>
      <button onclick="openCompanyMonitor(decodeURIComponent('${encodeURIComponent(comp.id)}'))" style="margin-top:6px;padding:4px 8px;cursor:pointer;">
        Ver Máquinas
      </button>
    `);
  });

  // Cards de empresas abaixo do mapa
  const container = document.getElementById('company-cards');
  container.innerHTML = getVisibleCompanies().map(c => `
    <div class="company-card" onclick="openCompanyMonitor(decodeURIComponent('${encodeURIComponent(c.id)}'))">
      <h4 style="color: var(--blue-dark); margin-bottom: 4px;">${escapeHTML(c.name)}</h4>
      <div style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 8px;">📍 ${escapeHTML(c.city)}</div>
      <div style="font-size: 0.85rem;">
        <strong>${c.machines.length}</strong> máquina(s) monitorada(s)
      </div>
    </div>
  `).join('');
}

window.openCompanyMonitor = function(companyId) {
  selectedCompanyId = companyId;
  selectedMachineId = null;
  selectedSensorId = null;
  switchTab('tab-monitor');
  renderMonitor();
};

// Drill-down de Monitoramento
function renderMonitor() {
  const company = getVisibleCompanies().find(c => c.id === selectedCompanyId) || getVisibleCompanies()[0];
  if (!company) {
    document.getElementById('monitor-content').innerHTML = '<p>Nenhuma empresa cadastrada.</p>';
    return;
  }

  const bc = document.getElementById('monitor-breadcrumb');
  const content = document.getElementById('monitor-content');
  const quick = document.getElementById('quick-company');
  if (quick) { quick.innerHTML = getVisibleCompanies().map(c => `<option value="${escapeHTML(c.id)}">${escapeHTML(c.name)}</option>`).join(''); quick.value = selectedCompanyId; quick.onchange = () => { selectedCompanyId = quick.value; selectedMachineId = null; selectedSensorId = null; renderMonitor(); }; }

  // Nível 3: Detalhe direto do Sensor
  if (selectedMachineId && selectedSensorId) {
    const machine = company.machines.find(m => m.id === selectedMachineId);
    const sensor = machine?.sensors.find(s => s.id === selectedSensorId);
    if (sensor) {
      const st = getSensorStatus(sensor);
      bc.innerHTML = `
        <button onclick="selectedMachineId=null;selectedSensorId=null;renderMonitor()">${escapeHTML(company.name)}</button> /
        <button onclick="selectedSensorId=null;renderMonitor()">${escapeHTML(machine.name)}</button> /
        <span>${escapeHTML(sensor.name)}</span>
      `;
      content.innerHTML = `
        <div class="card-title">
          <span>${escapeHTML(sensor.name)} (${escapeHTML(sensor.type)})</span>
          <span class="status-badge badge-${st}">${statusLabel(st)}</span>
        </div>
        <p style="color: var(--text-muted); margin-bottom: 16px;">
          Empresa: <strong>${escapeHTML(company.name)}</strong> &bull; Setor: <strong>${escapeHTML(machine.sector)}</strong>
        </p>
        <div class="stats-grid">
          <div class="stat-card">
            <div class="label">Leitura Atual (Tempo Real)</div>
            <div class="value">${escapeHTML(sensor.value)} ${escapeHTML(sensor.unit)}</div>
          </div>
          <div class="stat-card">
            <div class="label">Faixa Normal</div>
            <div class="value" style="font-size: 1.3rem;">${escapeHTML(sensor.min)} – ${escapeHTML(sensor.max)} ${escapeHTML(sensor.unit)}</div>
          </div>
          <div class="stat-card">
            <div class="label">Limite Crítico</div>
            <div class="value" style="font-size: 1.3rem; color: var(--red);">${escapeHTML(sensor.crit)} ${escapeHTML(sensor.unit)}</div>
          </div>
        </div>
        ${st === 'critical' ? '<div class="critical-alert">⚠️ ALERTA CRÍTICO: Algo está errado nesta máquina! Verificar imediatamente.</div>' : ''}
        <div style="margin-top: 14px;">
          <button class="btn btn-secondary btn-sm" onclick="toggleSensorFailure(decodeURIComponent('${encodeURIComponent(company.id)}'),decodeURIComponent('${encodeURIComponent(machine.id)}'),decodeURIComponent('${encodeURIComponent(sensor.id)}'))">${st === 'critical' ? 'Normalizar Leitura' : 'Simular Falha'}</button>
          <button class="btn btn-danger btn-sm" onclick="openTicket(decodeURIComponent('${encodeURIComponent(company.id)}'),decodeURIComponent('${encodeURIComponent(machine.id)}'),decodeURIComponent('${encodeURIComponent(sensor.id)}'))">
            📋 Abrir Ordem de Serviço (OS)
          </button>
        </div>
        <div class="chart-box">
          <strong style="color: var(--blue-dark); font-size: 0.92rem;">Histórico de Leituras (Tempo Real)</strong>
          <canvas id="sensor-chart" width="600" height="180" style="width: 100%; height: 180px; margin-top: 10px;"></canvas>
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
      bc.innerHTML = `
        <button onclick="selectedMachineId=null;renderMonitor()">${escapeHTML(company.name)}</button> /
        <span>${escapeHTML(machine.name)}</span>
      `;
      content.innerHTML = `
        <div class="card-title">
          <span>${escapeHTML(machine.name)} — Setor: ${escapeHTML(machine.sector)}</span>
        </div>
        <div class="sensor-grid">
          ${machine.sensors.map(s => {
            const st = getSensorStatus(s);
            return `
              <div class="sensor-card status-${st}" onclick="selectedSensorId=decodeURIComponent('${encodeURIComponent(s.id)}');renderMonitor()">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <strong>${escapeHTML(s.name)}</strong>
                  <span class="status-badge badge-${st}">${statusLabel(st)}</span>
                </div>
                <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:8px;">Tipo: ${escapeHTML(s.type)}</div>
                <div style="font-size:1.5rem;font-weight:700;color:var(--blue-dark);">${escapeHTML(s.value)} ${escapeHTML(s.unit)}</div>
                ${st === 'critical' ? '<div class="critical-alert">⚠️ Alerta vermelho: falha detectada!</div>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
      return;
    }
  }

  // Nível 1: Máquinas da Empresa
  bc.innerHTML = `<span>${escapeHTML(company.name)} (${escapeHTML(company.city)})</span>`;
  content.innerHTML = `
    <div class="card-title">Máquinas Monitoradas em ${escapeHTML(company.name)}</div>
    ${company.machines.length === 0 ? '<p>Nenhuma máquina cadastrada para esta empresa.</p>' : `
      <div class="company-list-grid">
        ${company.machines.map(m => {
          const hasCrit = m.sensors.some(s => getSensorStatus(s) === 'critical');
          return `
            <div class="company-card" onclick="selectedMachineId=decodeURIComponent('${encodeURIComponent(m.id)}');renderMonitor()">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h4 style="color:var(--blue-dark);">${escapeHTML(m.name)}</h4>
                ${hasCrit ? '<span class="status-badge badge-critical">⚠️ Crítico</span>' : '<span class="status-badge badge-normal">Operando</span>'}
              </div>
              <div style="font-size:0.85rem;color:var(--text-muted);margin:6px 0;">Setor: ${escapeHTML(m.sector)}</div>
              <div style="font-size:0.85rem;"><strong>${m.sensors.length}</strong> sensores ativos</div>
            </div>
          `;
        }).join('')}
      </div>
    `}
  `;
}

// Simulação em tempo real dos sensores
setInterval(() => {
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
            showToast(`⚠️ CRÍTICO: ${s.name} em ${m.name} (${c.name}) atingiu ${s.value} ${s.unit}`);
          }
        }
        s.history.push(s.value);
        if (s.history.length > 20) s.history.shift();
      });
    });
  });
  updateStats();
  if (document.getElementById('tab-monitor').classList.contains('active')) {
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
  select.innerHTML = getVisibleCompanies().map(c => `<option value="${escapeHTML(c.id)}">${escapeHTML(c.name)} (${escapeHTML(c.city)})</option>`).join('');
  calculateLogistics();
}

function calculateLogistics() {
  const compId = document.getElementById('log-company').value;
  const fuel = document.getElementById('log-fuel').value;
  const price = parseFloat(document.getElementById('log-price').value) || 0;
  const comp = getVisibleCompanies().find(c => c.id === compId);
  if (!comp) return;

  const straightKm = haversineKm(MINERVA_HQ.lat, MINERVA_HQ.lng, comp.lat, comp.lng);
  const roadKm = Math.max(5, straightKm * 1.22); // Fator rodoviário aproximado
  const isUrban = roadKm < 35;
  const avgSpeed = isUrban ? 35 : 80;
  const hours = roadKm / avgSpeed;
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);

  const kmPerLiter = isUrban ? VEHICLE_SPECS.urban[fuel] : VEHICLE_SPECS.highway[fuel];
  const liters = roadKm / kmPerLiter;

  document.getElementById('logistics-result').innerHTML = `
    <div class="stat-card">
      <div class="label">Distância rodoviária aproximada (estimativa)</div>
      <div class="value">${roadKm.toFixed(1)} km</div>
    </div>
    <div class="stat-card">
      <div class="label">Tempo Estimado de Viagem</div>
      <div class="value">${h}h ${m}min</div>
    </div>
    <div class="stat-card">
      <div class="label">Consumo (${fuel === 'gasoline' ? 'Gasolina' : 'Etanol'})</div>
      <div class="value">${liters.toFixed(2)} L</div>
    </div>
    <div class="stat-card"><div class="label">Custo estimado (ida)</div><div class="value">R$ ${(liters * price).toFixed(2)}</div></div>
    <div class="stat-card"><div class="label">Custo estimado (ida e volta)</div><div class="value">R$ ${(liters * price * 2).toFixed(2)}</div></div>
    <div class="stat-card">
      <div class="label">Média Utilizada (${isUrban ? 'Urbano' : 'Rodoviário'})</div>
      <div class="value">${kmPerLiter.toFixed(2)} km/l</div>
    </div>
  `;
}

document.getElementById('log-company').addEventListener('change', calculateLogistics);
document.getElementById('log-fuel').addEventListener('change', calculateLogistics);
document.getElementById('log-price').addEventListener('input', calculateLogistics);

// CRUD de Empresas
function renderCrudTable() {
  const tbody = document.getElementById('crud-table-body');
  tbody.innerHTML = companies.map(c => `
    <tr>
      <td><strong>${escapeHTML(c.name)}</strong></td>
      <td>${escapeHTML(c.city)}</td>
      <td>${c.machines.length}</td>
      <td style="display:flex;gap:6px;">
        <button class="btn btn-secondary btn-sm" onclick="editCompany(decodeURIComponent('${encodeURIComponent(c.id)}'))">Editar</button>
        <button class="btn btn-danger btn-sm" onclick="deleteCompany(decodeURIComponent('${encodeURIComponent(c.id)}'))">Excluir</button>
      </td>
    </tr>
  `).join('');
}

document.getElementById('crud-form').addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('crud-id').value;
  const name = document.getElementById('crud-name').value.trim();
  const city = document.getElementById('crud-city').value.trim();
  const lat = parseFloat(document.getElementById('crud-lat').value);
  const lng = parseFloat(document.getElementById('crud-lng').value);
  const errors = [];
  if (name.length < 3) errors.push('Nome deve ter pelo menos 3 caracteres.');
  if (city.length < 3) errors.push('Cidade deve ter pelo menos 3 caracteres.');
  if (!Number.isFinite(lat) || lat < -35 || lat > 6 || !Number.isFinite(lng) || lng < -75 || lng > -32) errors.push('Coordenadas devem estar dentro do Brasil.');
  if (errors.length) { showToast(errors[0]); return; }

  if (id) {
    const comp = companies.find(c => c.id === id);
    if (comp) {
      comp.name = name;
      comp.city = city;
      comp.lat = lat;
      comp.lng = lng;
    }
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
  }

  saveCompanies(companies);
  showToast(id ? 'Empresa atualizada.' : 'Empresa cadastrada.');
  resetCrudForm();
  refreshAll();
});

window.editCompany = function(id) {
  const comp = companies.find(c => c.id === id);
  if (!comp) return;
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
  companies = companies.filter(c => c.id !== id);
  saveCompanies(companies);
  showToast('Empresa excluída.');
  refreshAll();
};

function resetCrudForm() {
  document.getElementById('crud-form').reset();
  document.getElementById('crud-id').value = '';
  document.getElementById('crud-form-title').textContent = 'Cadastrar Nova Empresa';
  document.getElementById('crud-cancel').style.display = 'none';
}

document.getElementById('crud-cancel').addEventListener('click', resetCrudForm);

function refreshAll() {
  updateStats();
  renderMapMarkers();
  renderMonitor();
  renderLogisticsOptions();
  renderCrudTable();
  renderTickets();
}

// Gráfico Canvas puro para histórico do sensor
function drawSensorChart(sensor) {
  const canvas = document.getElementById('sensor-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const data = sensor.history && sensor.history.length ? sensor.history : [sensor.value];
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const minVal = Math.min(...data, sensor.min);
  const maxVal = Math.max(...data, sensor.crit);
  const range = maxVal - minVal || 1;
  const y = val => h - 20 - ((val - minVal) / range) * (h - 40);
  ctx.fillStyle = 'rgba(22,163,74,.12)'; ctx.fillRect(10, y(sensor.max), w - 20, y(sensor.min) - y(sensor.max));
  ctx.fillStyle = '#64748b'; ctx.font = '11px Segoe UI'; ctx.fillText(maxVal.toFixed(0), 2, 12); ctx.fillText(minVal.toFixed(0), 2, h - 22);
  ctx.strokeStyle = '#dc2626'; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(10, y(sensor.crit)); ctx.lineTo(w - 10, y(sensor.crit)); ctx.stroke(); ctx.setLineDash([]);

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, h - 20);
  ctx.lineTo(w, h - 20);
  ctx.stroke();

  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  data.forEach((val, i) => {
    const x = (i / Math.max(1, data.length - 1)) * (w - 20) + 10;
    const pointY = y(val);
    if (i === 0) ctx.moveTo(x, pointY); else ctx.lineTo(x, pointY);
  });
  ctx.stroke();
  const lastX = ((data.length - 1) / Math.max(1, data.length - 1)) * (w - 20) + 10; ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(lastX, y(data[data.length - 1]), 4, 0, Math.PI * 2); ctx.fill();
}

window.toggleSensorFailure = function(compId, maqId, sensId) { const s = companies.find(c => c.id === compId)?.machines.find(m => m.id === maqId)?.sensors.find(x => x.id === sensId); if (!s) return; s.value = getSensorStatus(s) === 'critical' ? s.min : s.crit + 1; s.history = [...(s.history || []), s.value].slice(-30); saveCompanies(companies); showToast(getSensorStatus(s) === 'critical' ? 'Falha simulada.' : 'Leitura normalizada.'); refreshAll(); selectedCompanyId = compId; selectedMachineId = maqId; selectedSensorId = sensId; renderMonitor(); };

// Notificações
function showToast(msg) {
  notifCount++;
  document.getElementById('notif-count').textContent = notifCount;
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

// Ordens de Serviço (Chamados)
window.openTicket = function(compId, maqId, sensId) {
  if (!getVisibleCompanies().some(company => company.id === compId)) return;
  const comp = companies.find(c => c.id === compId);
  const maq = comp?.machines.find(m => m.id === maqId);
  const sens = maq?.sensors.find(s => s.id === sensId);
  if (!comp || !maq || !sens) return;

  const roadKm = Math.max(5, haversineKm(MINERVA_HQ.lat, MINERVA_HQ.lng, comp.lat, comp.lng) * 1.22);
  const kmPerL = roadKm < 35 ? VEHICLE_SPECS.urban.gasoline : VEHICLE_SPECS.highway.gasoline;
  const liters = (roadKm / kmPerL).toFixed(2);

  const tickets = loadTickets();
  tickets.unshift({
    id: `OS-${window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`,
    companyId: comp.id,
    company: comp.name,
    machine: maq.name,
    sensor: `${sens.name} (${sens.value} ${sens.unit})`,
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
  if (isClient && !getVisibleCompanies().some(company => company.id === t?.companyId)) return;
  if (t) t.status = nextStatus;
  saveTickets(tickets);
  renderTickets();
};

window.clearResolvedTickets = function() {
  const visibleIds = new Set(getVisibleCompanies().map(company => company.id));
  saveTickets(loadTickets().filter(t => t.status !== 'Resolvida' || (isClient && !visibleIds.has(t.companyId))));
  renderTickets();
};

function renderTickets() {
  const tbody = document.getElementById('tickets-table-body');
  const board = document.getElementById('kanban-board');
  if (!tbody) return;
  const tickets = getVisibleTickets();

  if (board) {
    const cols = ['Aberta', 'Em Deslocamento', 'Resolvida'];
    board.innerHTML = cols.map(col => {
      const items = tickets.filter(t => t.status === col);
      return `
        <div class="kanban-col">
          <h4><span>${col}</span><span>${items.length}</span></h4>
          ${items.length === 0 ? '<div style="color:var(--text-muted);font-size:0.82rem;">Nenhum chamado</div>' : items.map(t => `
            <div class="kanban-item">
              <strong>${escapeHTML(t.id)} — ${escapeHTML(t.company)}</strong>
              <div style="color:var(--text-muted);margin:4px 0;">${escapeHTML(t.machine)} &bull; ${escapeHTML(t.sensor)}</div>
              <div style="font-size:0.78rem;color:var(--blue-primary);margin-bottom:8px;">🚗 ${escapeHTML(t.route)}</div>
              ${col === 'Aberta' ? `<button class="btn btn-secondary btn-sm" onclick="moveTicket(decodeURIComponent('${encodeURIComponent(t.id)}'),'Em Deslocamento')">Despachar Equipe</button>` : ''}
              ${col === 'Em Deslocamento' ? `<button class="btn btn-primary btn-sm" style="width:auto;" onclick="moveTicket(decodeURIComponent('${encodeURIComponent(t.id)}'),'Resolvida')">Concluir OS</button>` : ''}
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
        <td><strong>${escapeHTML(t.id)}</strong></td>
        <td>${escapeHTML(t.company)}<br/><small style="color:var(--text-muted);">${escapeHTML(t.machine)}</small></td>
        <td>${escapeHTML(t.sensor)}</td>
        <td>${escapeHTML(t.route)}</td>
        <td><span class="status-badge ${t.status === 'Aberta' ? 'badge-critical' : t.status === 'Em Deslocamento' ? 'badge-warning' : 'badge-normal'}">${escapeHTML(t.status)}</span></td>
        <td>${t.status !== 'Resolvida' ? `<button class="btn btn-secondary btn-sm" onclick="moveTicket(decodeURIComponent('${encodeURIComponent(t.id)}'),'Resolvida')">Resolver</button>` : '—'}</td>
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
initMap();
refreshAll();
