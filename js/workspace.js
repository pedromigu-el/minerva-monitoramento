// Contexto operacional por perfil. Dados calculados a partir da sessão atual.
(() => {
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  document.body.classList.add(isClient ? 'workspace-client' : 'workspace-admin');
  const overview = document.createElement('section');
  overview.className = 'role-overview card';
  document.getElementById('tab-map').prepend(overview);
  document.querySelector('#tab-map > .stats-grid').hidden = true;
  const history = document.createElement('section');
  history.id = 'tab-history'; history.className = 'tab-panel';
  document.querySelector('main').append(history);
  const historyTab = document.createElement('button');
  historyTab.className = 'nav-tab'; historyTab.dataset.tab = 'tab-history';
  historyTab.textContent = 'Histórico';
  historyTab.addEventListener('click', () => { refresh(); switchTab('tab-history'); });
  document.querySelector('.nav-tabs').append(historyTab);
  const label = (id, text) => { const el = document.querySelector(`[data-tab="${id}"] span`); if (el) el.textContent = text; };
  label('tab-map', isClient ? 'Minha Planta' : 'Operação global');
  label('tab-monitor', isClient ? 'Sensores' : 'Monitoramento');
  label('tab-tickets', isClient ? 'Chamados da unidade' : 'Gestão de OS');
  if (isClient) document.getElementById('brazil-map').closest('.card').hidden = true;
  const goSensors = () => { selectedCompanyId = getVisibleCompanies()[0]?.id || null; selectedMachineId = null; selectedSensorId = null; renderMonitor(); switchTab('tab-monitor'); };
  const metric = (title, value) => `<div class="role-metric"><span>${esc(title)}</span><strong>${esc(value)}</strong></div>`;
  function refresh() {
    const visible = getVisibleCompanies();
    const names = new Set(visible.map(c => c.name));
    const tickets = loadTickets().filter(t => !isClient || names.has(t.company));
    const sensors = visible.flatMap(c => c.machines.flatMap(m => m.sensors));
    const critical = sensors.filter(s => getSensorStatus(s) === 'critical').length;
    const alerts = visible.flatMap(c => c.machines.flatMap(m => m.sensors.map(s => ({c,m,s,status:getSensorStatus(s)})))).filter(a => a.status !== 'normal').sort((a,b) => (a.status === 'critical' ? 0 : 1) - (b.status === 'critical' ? 0 : 1));
    roleBadge.textContent = isClient ? `Cliente · ${visible[0]?.name || 'Unidade não vinculada'}` : 'Admin Minerva';
    const open = tickets.filter(t => t.status !== 'Resolvida').length;
    const metrics = isClient
      ? [['Máquinas monitoradas',visible.reduce((n,c)=>n+c.machines.length,0)],['Sensores ativos',sensors.length],['Alertas da planta',alerts.length],['OS em aberto',open]]
      : [['Empresas ativas',visible.length],['Sensores críticos',critical],['OS em aberto',open],['OS em deslocamento',tickets.filter(t=>t.status === 'Em Deslocamento').length]];
    overview.innerHTML = `<div class="role-heading"><div><span class="role-eyebrow">${isClient ? 'SUA UNIDADE' : 'CENTRAL MINERVA'}</span><h1>${isClient ? 'Saúde da sua planta' : 'Operação global'}</h1><p>${isClient ? esc(visible[0]?.name || 'Nenhuma unidade vinculada') + ' · ' + esc(visible[0]?.city || '') : 'Visão nacional · prioridades de manutenção e atendimento'}</p></div><span class="status-badge ${critical ? 'badge-critical' : 'badge-normal'}">${critical ? critical + ' sensores críticos' : 'Sem criticidade'}</span></div><div class="role-metrics">${metrics.map(([k,v])=>metric(k,v)).join('')}</div><div class="role-actions"></div><h2>${isClient ? 'Máquinas em atenção' : 'Clientes em risco · despacho recomendado'}</h2><div class="role-alerts">${alerts.length ? alerts.slice(0,8).map((a,i)=>`<button class="role-alert" data-alert="${i}"><span><strong>${esc(isClient ? a.m.name : a.c.name)}</strong><small>${esc(a.m.name)} · ${esc(a.s.name)}</small></span><span class="status-badge badge-${a.status}">${esc(statusLabel(a.status))}</span></button>`).join('') : '<p>Nenhum alerta ativo nas unidades visíveis.</p>'}</div>${!isClient ? '<p class="role-note">Priorização por severidade. Custos estimados estão em Logística; impacto financeiro e quantidade de técnicos ainda não são registrados.</p>' : ''}`;
    const actions = overview.querySelector('.role-actions');
    const add = (text, fn) => { const b = document.createElement('button'); b.className = 'btn btn-secondary btn-sm'; b.textContent = text; b.addEventListener('click',fn); actions.append(b); };
    add(isClient ? 'Abrir chamado · escolher sensor' : 'Inspecionar sensores',goSensors);
    add('Filtrar criticidade',()=>{monitorStatusFilter='critical'; const f=document.getElementById('monitor-status-filter'); if(f) f.value='critical'; goSensors();});
    add('Consultar histórico',()=>switchTab('tab-history'));
    if(!isClient){add('Cadastrar empresa',()=>switchTab('tab-crud'));add('Rotas e custos',()=>switchTab('tab-logistics'));add('Exportar dados',()=>switchTab('tab-notion'));add('Restaurar demo',()=>document.getElementById('restore-demo-btn').click());}
    overview.querySelectorAll('[data-alert]').forEach(b=>b.addEventListener('click',()=>{const a=alerts[Number(b.dataset.alert)]; openSensorFromNotif(a.c.id,a.m.id,a.s.id);}));
    const resolved=tickets.filter(t=>t.status==='Resolvida');
    history.innerHTML=`<div class="card"><h2>${isClient ? 'Histórico da unidade' : 'Histórico de atendimento'}</h2><p>Ordens de serviço resolvidas · ${resolved.length} registros</p>${resolved.length ? resolved.map(t=>`<article class="role-history"><strong>${esc(t.id)} · ${esc(t.machine)}</strong><p>${esc(t.company)} · ${esc(t.sensor)}</p><span class="status-badge badge-normal">Resolvida</span></article>`).join('') : '<p class="role-note">Nenhum chamado resolvido neste navegador.</p>'}</div>`;
  }
  refresh();
  setInterval(()=>{if(!overview.contains(document.activeElement) && !history.contains(document.activeElement)) refresh();},4000);
})();
