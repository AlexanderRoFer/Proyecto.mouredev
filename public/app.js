const metricLabels = [
  ['clientesActivos', 'Clientes activos'],
  ['contratosActivos', 'Contratos vigentes'],
  ['equiposDisponibles', 'Equipos disponibles'],
  ['solicitudesAbiertas', 'Solicitudes abiertas']
];

async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Error ${response.status}`);
  return response.json();
}

function renderMetrics(report) {
  document.querySelector('#metrics').innerHTML = metricLabels.map(([key, label]) => `
    <article class="metric"><span>${label}</span><strong>${report[key] ?? 0}</strong></article>
  `).join('');
}

function renderRequests(requests) {
  const open = requests.filter((item) => item.estado === 'abierta' || item.estado === 'en_proceso');
  document.querySelector('#requests').innerHTML = open.length ? open.map((item) => `
    <div class="row"><div><strong>${item.tipo}</strong><br><small>${item.descripcion || 'Sin descripcion'}</small></div><span class="priority">${item.prioridad}</span></div>
  `).join('') : '<p class="empty">No hay solicitudes abiertas.</p>';
}

function renderInventory(report) {
  const total = report.totalEquipos || 0;
  const percent = total ? Math.round((report.disponibles / total) * 100) : 0;
  document.querySelector('#inventory').innerHTML = `
    <div class="row"><span>Total de equipos</span><strong>${total}</strong></div>
    <div class="row"><span>Disponibles</span><strong>${report.disponibles}</strong></div>
    <div class="row"><span>Asignados</span><strong>${report.asignados}</strong></div>
    <div><small>${percent}% disponible</small><div class="bar"><i style="width:${percent}%"></i></div></div>
  `;
}

async function loadDashboard() {
  try {
    const [health, report, requests, inventory] = await Promise.all([
      getJson('/health'), getJson('/api/reportes/operativos'), getJson('/api/solicitudes'), getJson('/api/reportes/inventario')
    ]);
    document.querySelector('#health').textContent = health.ok ? 'API conectada' : 'API con alertas';
    renderMetrics(report); renderRequests(requests); renderInventory(inventory);
  } catch (error) {
    document.querySelector('#health').textContent = 'API no disponible';
    document.querySelector('#metrics').innerHTML = '<p class="empty">No fue posible cargar las metricas.</p>';
  }
}

loadDashboard();
