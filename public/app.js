const statKeys = {
  clientesActivos: document.getElementById('clientesActivos'),
  contratosActivos: document.getElementById('contratosActivos'),
  equiposDisponibles: document.getElementById('equiposDisponibles'),
  solicitudesAbiertas: document.getElementById('solicitudesAbiertas'),
  totalClientes: document.getElementById('totalClientes'),
  totalContratos: document.getElementById('totalContratos'),
  totalEquipos: document.getElementById('totalEquipos'),
  totalSolicitudes: document.getElementById('totalSolicitudes')
};

const inventoryList = document.getElementById('inventoryList');
const activityList = document.getElementById('activityList');
const stockStatus = document.getElementById('stockStatus');
const toast = document.getElementById('toast');
let clientCatalog = [];
let planCatalog = [];

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.style.background = isError ? 'rgba(239, 68, 68, 0.16)' : 'rgba(34, 197, 94, 0.16)';
  toast.style.borderColor = isError ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)';
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || `Error ${response.status} al consultar ${url}`);
  }
  return response.json();
}

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'No se pudo guardar la información');
  }
  return data;
}

function renderMetrics(metrics = {}) {
  statKeys.clientesActivos.textContent = metrics.clientesActivos ?? 0;
  statKeys.contratosActivos.textContent = metrics.contratosActivos ?? 0;
  statKeys.equiposDisponibles.textContent = metrics.equiposDisponibles ?? 0;
  statKeys.solicitudesAbiertas.textContent = metrics.solicitudesAbiertas ?? 0;
  statKeys.totalClientes.textContent = metrics.totalClientes ?? 0;
  statKeys.totalContratos.textContent = metrics.totalContratos ?? 0;
  statKeys.totalEquipos.textContent = metrics.totalEquipos ?? 0;
  statKeys.totalSolicitudes.textContent = metrics.totalSolicitudes ?? 0;

  document.getElementById('reportClientesActivos').textContent = metrics.clientesActivos ?? 0;
  document.getElementById('reportContratosActivos').textContent = metrics.contratosActivos ?? 0;
  document.getElementById('reportEquiposDisponibles').textContent = metrics.equiposDisponibles ?? 0;
  document.getElementById('reportSolicitudesAbiertas').textContent = metrics.solicitudesAbiertas ?? 0;
}

function renderInventory(data = []) {
  if (!Array.isArray(data) || data.length === 0) {
    inventoryList.innerHTML = '<div class="module-list-item"><strong>No hay inventario disponible</strong></div>';
    return;
  }

  const statusLabel = (estado) => {
    if (estado === 'disponible') return 'Disponible';
    if (estado === 'asignado') return 'Asignado';
    if (estado === 'en_reparacion') return 'En reparación';
    return estado;
  };

  inventoryList.innerHTML = data.map((item) => `
    <div class="inventory-item">
      <div class="left">
        <strong>${item.tipo}</strong>
        <span>${item.marca} ${item.modelo}</span>
      </div>
      <div class="right">
        <strong>${statusLabel(item.estado)}</strong>
        <span>Serial: ${item.serial}</span>
      </div>
    </div>
  `).join('');

  const disponibles = data.filter((item) => item.estado === 'disponible').length;
  stockStatus.textContent = disponibles <= 1 ? 'Crítico' : 'Normal';
  stockStatus.className = `chip ${disponibles <= 1 ? 'alert' : 'success'}`;
}

function renderActivity() {
  const items = [
    { title: 'Instalación completada', text: 'Ana Gómez quedó activa en Internet 100', time: '08:30' },
    { title: 'Mantenimiento programado', text: 'Se revisará la señal del router de Luis Torres', time: '10:15' },
    { title: 'Inventario revisado', text: 'Se confirmó el stock disponible del almacén', time: '12:00' },
    { title: 'Solicitud prioritaria', text: 'Se evaluó un caso de servicio con atención inmediata', time: '14:40' }
  ];

  activityList.innerHTML = items.map((item) => `
    <div class="timeline-item">
      <span class="timeline-dot"></span>
      <div class="timeline-content"><strong>${item.title}</strong><span>${item.text}</span></div>
      <span class="timeline-time">${item.time}</span>
    </div>
  `).join('');
}

function renderClients(clients = []) {
  const clientsList = document.getElementById('clientesList');
  clientsList.innerHTML = clients.length ? clients.map((client) => `
    <div class="module-list-item">
      <div>
        <strong>${client.nombre}</strong>
        <small>${client.email} • ${client.telefono}</small>
      </div>
      <span class="module-tag">${client.estado}</span>
    </div>
  `).join('') : '<div class="module-list-item"><strong>No hay clientes registrados</strong></div>';
}

function renderContracts(contracts = []) {
  const contractsList = document.getElementById('contratosList');
  contractsList.innerHTML = contracts.length ? contracts.map((contract) => `
    <div class="module-list-item">
      <div>
        <strong>Contrato #${contract.id}</strong>
        <small>Cliente ${contract.clienteId} • Plan ${contract.planId}</small>
      </div>
      <span class="module-tag">${contract.estado}</span>
    </div>
  `).join('') : '<div class="module-list-item"><strong>No hay contratos registrados</strong></div>';
}

function renderInventoryModule(inventory = []) {
  const inventoryModule = document.getElementById('inventarioList');
  inventoryModule.innerHTML = inventory.length ? inventory.map((item) => `
    <div class="module-list-item">
      <div>
        <strong>${item.marca} ${item.modelo}</strong>
        <small>${item.tipo} • Serial ${item.serial}</small>
      </div>
      <span class="module-tag">${item.estado}</span>
    </div>
  `).join('') : '<div class="module-list-item"><strong>No hay equipos registrados</strong></div>';
}

function renderRequests(requests = []) {
  const requestsList = document.getElementById('solicitudesList');
  requestsList.innerHTML = requests.length ? requests.map((request) => `
    <div class="module-list-item">
      <div>
        <strong>${request.tipo}</strong>
        <small>Cliente ${request.clienteId} • ${request.descripcion || 'Sin detalle'}</small>
      </div>
      <span class="module-tag">${request.estado}</span>
    </div>
  `).join('') : '<div class="module-list-item"><strong>No hay solicitudes registradas</strong></div>';
}

function renderEstadoInventario(estadoData = []) {
  const container = document.getElementById('inventarioPorEstado');
  container.innerHTML = estadoData.length ? estadoData.map((item) => `
    <div class="mini-list-item"><span>${item.estado}</span><strong>${item.cantidad}</strong></div>
  `).join('') : '<div class="mini-list-item"><span>Sin datos</span><strong>0</strong></div>';
}

function renderStockGeneral(report = {}) {
  const container = document.getElementById('stockGeneral');
  container.innerHTML = `
    <div class="mini-list-item"><span>Total equipos</span><strong>${report.totalEquipos ?? 0}</strong></div>
    <div class="mini-list-item"><span>Disponibles</span><strong>${report.disponibles ?? 0}</strong></div>
    <div class="mini-list-item"><span>Asignados</span><strong>${report.asignados ?? 0}</strong></div>
    <div class="mini-list-item"><span>En reparación</span><strong>${report.enReparacion ?? 0}</strong></div>
  `;
}

function wireClientSuggestions({ inputId, idInputId, documentInputId, listId }) {
  const input = document.getElementById(inputId);
  const idInput = document.getElementById(idInputId);
  const documentInput = document.getElementById(documentInputId);
  const list = document.getElementById(listId);

  if (!input || !idInput || !list) return;

  const renderSuggestions = (value) => {
    const term = value.trim().toLowerCase();
    const matches = term
      ? clientCatalog.filter((client) => client.nombre.toLowerCase().includes(term)).slice(0, 5)
      : [];

    if (!matches.length) {
      list.innerHTML = '';
      list.classList.remove('show');
      return;
    }

    list.innerHTML = matches.map((client) => `
      <button type="button" class="suggestion-item" data-client-id="${client.id}" data-client-name="${client.nombre}" data-client-documento="${client.documento}">
        <span>${client.nombre}</span>
        <span>${client.documento}</span>
      </button>
    `).join('');

    list.classList.add('show');
  };

  input.addEventListener('input', (event) => {
    const value = event.target.value;
    renderSuggestions(value);

    if (!value.trim()) {
      idInput.value = '';
      if (documentInput) documentInput.value = '';
    }
  });

  list.addEventListener('click', (event) => {
    const item = event.target.closest('.suggestion-item');
    if (!item) return;

    const clientId = item.dataset.clientId;
    const clientName = item.dataset.clientName;
    const clientDocumento = item.dataset.clientDocumento;
    idInput.value = clientId;
    if (documentInput) documentInput.value = clientDocumento;
    input.value = clientName;
    list.classList.remove('show');
    list.innerHTML = '';
  });

  input.addEventListener('blur', () => {
    setTimeout(() => {
      list.classList.remove('show');
    }, 120);
  });

  input.addEventListener('focus', () => {
    renderSuggestions(input.value);
  });
}

function populatePlanSelect() {
  const select = document.getElementById('planSelect');
  if (!select) return;

  if (!planCatalog.length) {
    select.innerHTML = '<option value="">No hay planes disponibles</option>';
    return;
  }

  select.innerHTML = planCatalog.map((plan) => `
    <option value="${plan.id}">${plan.nombre} - ${plan.velocidad} (${Number(plan.precio).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })})</option>
  `).join('');
}

async function refreshData() {
  try {
    const [metrics, inventory, clients, contracts, requests, stock, planes, estadoSummary] = await Promise.all([
      fetchJson('/api/reportes/operativos'),
      fetchJson('/api/equipos'),
      fetchJson('/api/clientes'),
      fetchJson('/api/contratos'),
      fetchJson('/api/solicitudes'),
      fetchJson('/api/reportes/inventario'),
      fetchJson('/api/planes'),
      fetchJson('/api/equipos/estado')
    ]);

    clientCatalog = clients || [];
    planCatalog = planes || [];

    renderMetrics(metrics);
    renderInventory(inventory);
    renderClients(clients);
    renderContracts(contracts);
    renderInventoryModule(inventory);
    renderRequests(requests);
    renderEstadoInventario(estadoSummary);
    renderStockGeneral(stock);
    renderActivity();
    populatePlanSelect();
  } catch (error) {
    console.error(error);
    showToast(error.message || 'No se pudieron cargar los módulos', true);
  }
}

function bindNavigation() {
  document.querySelectorAll('.nav-link').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.nav-link').forEach((item) => item.classList.toggle('active', item === button));
      document.querySelectorAll('.module-section').forEach((section) => {
        section.classList.toggle('active', section.id === button.dataset.section);
      });
    });
  });
}

function bindSuggestionInputs() {
  wireClientSuggestions({ inputId: 'contratoClienteNombre', idInputId: 'contratoClienteId', documentInputId: 'contratoClienteDocumento', listId: 'contratoClienteSuggestions' });
  wireClientSuggestions({ inputId: 'equipoClienteNombre', idInputId: 'equipoClienteId', documentInputId: 'equipoClienteDocumento', listId: 'equipoClienteSuggestions' });
  wireClientSuggestions({ inputId: 'solicitudClienteNombre', idInputId: 'solicitudClienteId', documentInputId: 'solicitudClienteDocumento', listId: 'solicitudClienteSuggestions' });
}

function bindForms() {
  document.getElementById('clienteForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    try {
      await postJson('/api/clientes', payload);
      event.currentTarget.reset();
      showToast('Cliente creado correctamente');
      await refreshData();
    } catch (error) {
      showToast(error.message, true);
    }
  });

  document.getElementById('contratoForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    try {
      await postJson('/api/contratos', payload);
      event.currentTarget.reset();
      document.getElementById('contratoClienteNombre').value = '';
      document.getElementById('contratoClienteDocumento').value = '';
      document.getElementById('contratoClienteId').value = '';
      document.getElementById('contratoClienteSuggestions').innerHTML = '';
      populatePlanSelect();
      showToast('Contrato creado correctamente');
      await refreshData();
    } catch (error) {
      showToast(error.message, true);
    }
  });

  document.getElementById('equipoForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    if (payload.clienteId === '') delete payload.clienteId;
    try {
      await postJson('/api/equipos', payload);
      event.currentTarget.reset();
      document.getElementById('equipoClienteNombre').value = '';
      document.getElementById('equipoClienteSuggestions').innerHTML = '';
      showToast('Equipo registrado correctamente');
      await refreshData();
    } catch (error) {
      showToast(error.message, true);
    }
  });

  document.getElementById('solicitudForm').addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    try {
      await postJson('/api/solicitudes', payload);
      event.currentTarget.reset();
      document.getElementById('solicitudClienteNombre').value = '';
      document.getElementById('solicitudClienteSuggestions').innerHTML = '';
      showToast('Solicitud creada correctamente');
      await refreshData();
    } catch (error) {
      showToast(error.message, true);
    }
  });

  document.getElementById('refreshDataBtn').addEventListener('click', refreshData);
}

bindNavigation();
bindForms();
bindSuggestionInputs();
refreshData();
