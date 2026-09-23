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
const AUTH_STORAGE_KEY = 'ispAuthUser';
const ROLE_PERMISSIONS = {
  super_admin: ['dashboard', 'clientes', 'contratos', 'admin', 'inventario', 'solicitudes', 'reportes', 'activacion'],
  tecnico: ['dashboard', 'activacion', 'reportes']
};
let clientCatalog = [];
let planCatalog = [];
let contractCatalog = [];
let serviceCatalog = [];
let currentRole = localStorage.getItem('ispRole') || 'super_admin';

function getStoredUser() {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    return null;
  }
}

function setStoredUser(user) {
  if (!user) {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return;
  }
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

function renderLoggedUser() {
  const user = getStoredUser();
  const loggedUserName = document.getElementById('loggedUserName');
  const loggedUserEmail = document.getElementById('loggedUserEmail');
  const logoutBtn = document.getElementById('logoutBtn');

  if (!user) {
    if (window.location.pathname !== '/login.html') {
      window.location.href = '/login.html';
    }
    return;
  }

  if (loggedUserName) {
    loggedUserName.textContent = user.nombre || 'Administrador';
  }
  if (loggedUserEmail) {
    loggedUserEmail.textContent = user.email || 'user';
  }
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      setStoredUser(null);
      localStorage.removeItem('ispRole');
      window.location.href = '/login.html';
    });
  }
}

function normalizeRole(role) {
  const value = String(role || 'super_admin').trim().toLowerCase();
  if (value === 'superadmin' || value === 'admin') {
    return 'super_admin';
  }
  if (value === 'tecnico' || value === 'technician') {
    return 'tecnico';
  }
  return 'super_admin';
}

function showToast(message, isError = false) {
  toast.textContent = message;
  toast.style.background = isError ? 'rgba(239, 68, 68, 0.16)' : 'rgba(34, 197, 94, 0.16)';
  toast.style.borderColor = isError ? 'rgba(239, 68, 68, 0.3)' : 'rgba(34, 197, 94, 0.3)';
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2400);
}

async function fetchJson(url, options = {}) {
  const headers = {
    'X-User-Role': currentRole,
    ...(options.headers || {})
  };

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || `Error ${response.status} al consultar ${url}`);
  }
  return response.json();
}

async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-User-Role': currentRole },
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
  if (clientsList) {
    clientsList.innerHTML = clients.length ? clients.map((client) => {
      const estado = String(client.estado || 'activo').toLowerCase();
      const isActive = estado === 'activo';
      const isInactive = estado === 'inactivo';

      return `
        <div class="module-list-item">
          <div>
            <strong>${client.nombre}</strong>
            <small>${client.email} • ${client.telefono}</small>
          </div>
          <div class="client-actions">
            <span class="module-tag client-status ${isActive ? 'status-active' : 'status-inactive'}">${estado}</span>
            <button type="button" class="client-action-btn" data-state="${estado}" data-client-id="${client.id}" data-client-action="activate" ${isActive ? 'disabled' : ''}>Activar</button>
            <button type="button" class="client-action-btn client-action-btn-danger" data-state="${estado}" data-client-id="${client.id}" data-client-action="deactivate" ${isInactive ? 'disabled' : ''}>Desactivar</button>
            <button type="button" class="client-edit-btn" data-client-id="${client.id}">Editar</button>
          </div>
        </div>
      `;
    }).join('') : '<div class="module-list-item"><strong>No hay clientes registrados</strong></div>';
  }

  const clientesSolicitudesList = document.getElementById('clientesSolicitudesList');
  if (clientesSolicitudesList) {
    clientesSolicitudesList.innerHTML = clients.length ? clients.map((client) => {
      const estado = String(client.estado || 'activo').toLowerCase();
      const isActive = estado === 'activo';
      return `
        <div class="module-list-item">
          <div>
            <strong>${client.nombre}</strong>
            <small>${client.documento} • ${client.email}</small>
          </div>
          <div class="client-actions">
            <span class="module-tag client-status ${isActive ? 'status-active' : 'status-inactive'}">${estado}</span>
          </div>
        </div>
      `;
    }).join('') : '<div class="module-list-item"><strong>No hay clientes creados</strong></div>';
  }
}

function renderContracts(contracts = []) {
  const contractsList = document.getElementById('contratosList');
  const select = document.getElementById('contratoEditSelect');

  contractsList.innerHTML = contracts.length ? contracts.map((contract) => `
    <div class="module-list-item">
      <div>
        <strong>Contrato #${contract.id}</strong>
        <small>Cliente ${contract.clienteId} • Plan ${contract.planId}</small>
      </div>
      <span class="module-tag">${contract.estado}</span>
    </div>
  `).join('') : '<div class="module-list-item"><strong>No hay contratos registrados</strong></div>';

  if (select) {
    select.innerHTML = '<option value="">Seleccione un contrato</option>' + contracts.map((contract) => `
      <option value="${contract.id}">Contrato #${contract.id} - Cliente ${contract.clienteId}</option>
    `).join('');
  }
}

function renderPlanList(planes = []) {
  const container = document.getElementById('planesList');
  if (!container) return;

  container.innerHTML = planes.length ? planes.map((plan) => `
    <div class="module-list-item">
      <div>
        <strong>${plan.nombre}</strong>
        <small>${plan.tipoServicio} • ${plan.velocidad} • ${Number(plan.precio).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })}</small>
      </div>
      <div style="display:flex; gap:8px; align-items:center;">
        <button type="button" class="secondary-btn plan-edit-btn" data-plan-id="${plan.id}">Editar</button>
      </div>
    </div>
  `).join('') : '<div class="module-list-item"><strong>No hay planes registrados</strong></div>';
}

function renderActivationServices(services = []) {
  const select = document.getElementById('serviciosActivacionSelect');
  if (!select) return;

  select.innerHTML = '<option value="">Seleccione un servicio</option>' + services.map((service) => `
    <option value="${service.id}">Servicio #${service.id} • ${service.tipo}</option>
  `).join('');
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
  if (!requestsList) return;

  requestsList.innerHTML = requests.length ? requests.map((request) => `
    <div class="module-list-item">
      <div>
        <strong>${request.tipo}</strong>
        <small>Cliente ${request.clienteId} • ${request.descripcion || 'Sin detalle'}</small>
      </div>
      <span class="module-tag">${request.estado || 'abierta'}</span>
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
    const [metrics, inventory, clients, contracts, requests, stock, planes, estadoSummary, services] = await Promise.all([
      fetchJson('/api/reportes/operativos'),
      fetchJson('/api/equipos'),
      fetchJson('/api/clientes'),
      fetchJson('/api/contratos'),
      fetchJson('/api/solicitudes'),
      fetchJson('/api/reportes/inventario'),
      fetchJson('/api/planes'),
      fetchJson('/api/equipos/estado'),
      fetchJson('/api/servicios')
    ]);

    clientCatalog = clients || [];
    planCatalog = planes || [];
    contractCatalog = contracts || [];
    serviceCatalog = services || [];

    renderMetrics(metrics);
    renderInventory(inventory);
    renderClients(clients);
    populateClientDocumentSelect();
    renderContracts(contracts);
    renderInventoryModule(inventory);
    renderRequests(requests);
    renderEstadoInventario(estadoSummary);
    renderStockGeneral(stock);
    renderActivity();
    populatePlanSelect();
    renderActivationServices(serviceCatalog);
    applyRoleUI();
  } catch (error) {
    console.error(error);
    showToast(error.message || 'No se pudieron cargar los módulos', true);
  }
}

function syncDashboardHeader() {
  const dashboardTopbar = document.getElementById('dashboardTopbar');
  const activeSection = document.querySelector('.module-section.active')?.id || 'dashboard';

  if (!dashboardTopbar) return;
  dashboardTopbar.style.display = activeSection === 'dashboard' ? 'flex' : 'none';
  dashboardTopbar.dataset.visible = String(activeSection === 'dashboard');
}

function applyRoleUI() {
  currentRole = normalizeRole(localStorage.getItem('ispRole') || 'super_admin');
  const selector = document.getElementById('roleSelector');
  if (selector) {
    selector.value = currentRole;
  }

  const allowedSections = ROLE_PERMISSIONS[currentRole] || ROLE_PERMISSIONS.super_admin;
  document.querySelectorAll('.nav-link').forEach((button) => {
    const allowed = button.dataset.role === 'all' || allowedSections.includes(button.dataset.section);
    button.style.display = allowed ? 'block' : 'none';
    if (button.dataset.section === 'dashboard') {
      button.style.display = 'block';
    }
  });

  const firstVisibleButton = [...document.querySelectorAll('.nav-link')].find((button) => button.style.display !== 'none') || document.querySelector('.nav-link');
  document.querySelectorAll('.module-section').forEach((section) => {
    const visible = allowedSections.includes(section.id) || section.id === 'dashboard';
    const showSection = visible && section.id === (firstVisibleButton?.dataset.section || 'dashboard');
    section.style.display = showSection ? 'block' : 'none';
    section.classList.toggle('active', showSection);
  });

  if (firstVisibleButton) {
    document.querySelectorAll('.nav-link').forEach((item) => item.classList.toggle('active', item === firstVisibleButton));
  }

  syncDashboardHeader();
}

function bindNavigation() {
  document.querySelectorAll('.nav-link').forEach((button) => {
    button.addEventListener('click', () => {
      const visibleRoles = ROLE_PERMISSIONS[currentRole] || ROLE_PERMISSIONS.super_admin;
      document.querySelectorAll('.nav-link').forEach((item) => item.classList.toggle('active', item === button));
      document.querySelectorAll('.module-section').forEach((section) => {
        const shouldShow = visibleRoles.includes(section.id) && section.id === button.dataset.section;
        section.classList.toggle('active', shouldShow);
        section.style.display = shouldShow ? 'block' : 'none';
      });
      syncDashboardHeader();
    });
  });
}

function bootstrapAuth() {
  const storedUser = getStoredUser();
  if (!storedUser && window.location.pathname !== '/login.html') {
    window.location.replace('/login.html');
    return false;
  }
  if (storedUser) {
    currentRole = normalizeRole(storedUser.rol || 'super_admin');
    localStorage.setItem('ispRole', currentRole);
    renderLoggedUser();
  }
  return Boolean(storedUser);
}

function bindContractSubmodules() {
  document.querySelectorAll('.submodule-btn:not(.solicitud-submodule-btn)').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.submodule-btn:not(.solicitud-submodule-btn)').forEach((item) => item.classList.toggle('active', item === button));
      document.querySelectorAll('.submodule-panel').forEach((panel) => {
        panel.classList.toggle('active', panel.id === `${button.dataset.contractPanel}-panel`);
      });
    });
  });
}

function bindSolicitudSubmodules() {
  document.querySelectorAll('.solicitud-submodule-btn').forEach((button) => {
    button.addEventListener('click', () => {
      const selectedKey = button.dataset.solicitudPanel;
      document.querySelectorAll('.solicitud-submodule-btn').forEach((item) => item.classList.toggle('active', item === button));
      document.querySelectorAll('.solicitud-submodule-panel').forEach((panel) => {
        panel.classList.toggle('active', panel.id === `${selectedKey}-panel`);
      });
    });
  });

  const defaultButton = document.querySelector('.solicitud-submodule-btn[data-solicitud-panel="cliente"]');
  const defaultPanel = document.getElementById('cliente-panel');
  if (defaultButton && defaultPanel) {
    defaultButton.classList.add('active');
    defaultPanel.classList.add('active');
    document.getElementById('solicitud-panel')?.classList.remove('active');
    document.querySelectorAll('.solicitud-submodule-btn').forEach((button) => {
      if (button !== defaultButton) {
        button.classList.remove('active');
      }
    });
  }
}

function bindSuggestionInputs() {
  wireClientSuggestions({ inputId: 'contratoClienteNombre', idInputId: 'contratoClienteId', documentInputId: 'contratoClienteDocumento', listId: 'contratoClienteSuggestions' });
  wireClientSuggestions({ inputId: 'equipoClienteNombre', idInputId: 'equipoClienteId', documentInputId: 'equipoClienteDocumento', listId: 'equipoClienteSuggestions' });
  wireClientSuggestions({ inputId: 'solicitudClienteNombre', idInputId: 'solicitudClienteId', documentInputId: 'solicitudClienteDocumento', listId: 'solicitudClienteSuggestions' });
}

function populateClientDocumentSelect() {
  const select = document.getElementById('clienteDocumentoSelect');
  if (!select) return;

  select.innerHTML = '<option value="">Seleccione un cliente</option>' + clientCatalog.map((client) => `
    <option value="${client.documento}">${client.documento} - ${client.nombre}</option>
  `).join('');
}

function setSubmitButtonState(button, isSubmitting, text) {
  if (!button) return;
  button.disabled = isSubmitting;
  button.textContent = text;
}

function bindForms() {
  const clienteForm = document.getElementById('clienteForm');
  if (clienteForm) {
    clienteForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitButton = event.submitter || event.currentTarget.querySelector('button[type="submit"]');
      if (submitButton && submitButton.disabled) return;

      const formData = new FormData(event.currentTarget);
      const payload = Object.fromEntries(formData.entries());
      try {
        setSubmitButtonState(submitButton, true, 'Creando...');
        await postJson('/api/clientes', payload);
        event.currentTarget.reset();
        showToast('Cliente creado correctamente');
        await refreshData();
      } catch (error) {
        showToast(error.message, true);
      } finally {
        setSubmitButtonState(submitButton, false, 'Crear cliente');
      }
    });
  }

  const editarClienteForm = document.getElementById('editarClienteForm');
  if (editarClienteForm) {
    editarClienteForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const clienteId = formData.get('clienteId');
      const payload = Object.fromEntries(formData.entries());
      if (!clienteId) {
        showToast('Selecciona un cliente para editar', true);
        return;
      }

      try {
        const response = await fetch(`/api/clientes/${clienteId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'X-User-Role': currentRole },
          body: JSON.stringify({
            nombre: payload.nombre,
            documento: payload.documento,
            telefono: payload.telefono,
            email: payload.email,
            direccion: payload.direccion,
            estado: payload.estado
          })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'No se pudo actualizar el cliente');
        }
        event.currentTarget.reset();
        showToast('Cliente actualizado correctamente');
        await refreshData();
      } catch (error) {
        showToast(error.message, true);
      }
    });
  }

  const contratoForm = document.getElementById('contratoForm');
  if (contratoForm) {
    contratoForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const payload = Object.fromEntries(formData.entries());
      try {
        await postJson('/api/contratos', payload);
        event.currentTarget.reset();
        const contratoClienteNombre = document.getElementById('contratoClienteNombre');
        const contratoClienteDocumento = document.getElementById('contratoClienteDocumento');
        const contratoClienteId = document.getElementById('contratoClienteId');
        const contratoClienteSuggestions = document.getElementById('contratoClienteSuggestions');
        if (contratoClienteNombre) contratoClienteNombre.value = '';
        if (contratoClienteDocumento) contratoClienteDocumento.value = '';
        if (contratoClienteId) contratoClienteId.value = '';
        if (contratoClienteSuggestions) contratoClienteSuggestions.innerHTML = '';
        populatePlanSelect();
        showToast('Contrato creado correctamente');
        await refreshData();
      } catch (error) {
        showToast(error.message, true);
      }
    });
  }

  const editarContratoForm = document.getElementById('editarContratoForm');
  if (editarContratoForm) {
    editarContratoForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const contratoId = formData.get('contratoId');
      const payload = Object.fromEntries(formData.entries());
      if (!contratoId) {
        showToast('Debes seleccionar un contrato para editar', true);
        return;
      }

      try {
        await fetch(`/api/contratos/${contratoId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(async (response) => {
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(data.message || 'No se pudo actualizar el contrato');
          }
          return data;
        });
        showToast('Contrato actualizado correctamente');
        await refreshData();
        event.currentTarget.reset();
      } catch (error) {
        showToast(error.message, true);
      }
    });
  }

  const contratoEditSelect = document.getElementById('contratoEditSelect');
  if (contratoEditSelect) {
    contratoEditSelect.addEventListener('change', async (event) => {
      const contratoId = event.target.value;
      if (!contratoId) {
        const editarContratoClienteNombre = document.getElementById('editarContratoClienteNombre');
        const editarContratoClienteDocumento = document.getElementById('editarContratoClienteDocumento');
        const editarContratoClienteId = document.getElementById('editarContratoClienteId');
        if (editarContratoClienteNombre) editarContratoClienteNombre.value = '';
        if (editarContratoClienteDocumento) editarContratoClienteDocumento.value = '';
        if (editarContratoClienteId) editarContratoClienteId.value = '';
        return;
      }

      const contrato = (await fetchJson('/api/contratos')).find((item) => String(item.id) === String(contratoId));
      if (!contrato) return;

      const editarContratoClienteId = document.getElementById('editarContratoClienteId');
      const editarContratoClienteNombre = document.getElementById('editarContratoClienteNombre');
      const editarContratoClienteDocumento = document.getElementById('editarContratoClienteDocumento');
      const editarPlanSelect = document.getElementById('editarPlanSelect');
      const editarFechaInicio = document.getElementById('editarFechaInicio');
      const editarFechaFin = document.getElementById('editarFechaFin');
      const editarContratoEstado = document.getElementById('editarContratoEstado');

      if (editarContratoClienteId) editarContratoClienteId.value = contrato.clienteId;
      const cliente = clientCatalog.find((item) => item.id === contrato.clienteId);
      if (editarContratoClienteNombre) editarContratoClienteNombre.value = cliente ? cliente.nombre : '';
      if (editarContratoClienteDocumento) editarContratoClienteDocumento.value = cliente ? cliente.documento : '';
      if (editarPlanSelect) editarPlanSelect.value = contrato.planId;
      if (editarFechaInicio) editarFechaInicio.value = contrato.fechaInicio;
      if (editarFechaFin) editarFechaFin.value = contrato.fechaFin;
      if (editarContratoEstado) editarContratoEstado.value = contrato.estado;
    });
  }

  const equipoForm = document.getElementById('equipoForm');
  if (equipoForm) {
    equipoForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const payload = Object.fromEntries(formData.entries());
      if (payload.clienteId === '') delete payload.clienteId;
      try {
        await postJson('/api/equipos', payload);
        event.currentTarget.reset();
        const equipoClienteNombre = document.getElementById('equipoClienteNombre');
        const equipoClienteSuggestions = document.getElementById('equipoClienteSuggestions');
        if (equipoClienteNombre) equipoClienteNombre.value = '';
        if (equipoClienteSuggestions) equipoClienteSuggestions.innerHTML = '';
        showToast('Equipo registrado correctamente');
        await refreshData();
      } catch (error) {
        showToast(error.message, true);
      }
    });
  }

  const solicitudForm = document.getElementById('solicitudForm');
  if (solicitudForm) {
    solicitudForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitButton = event.submitter || event.currentTarget.querySelector('button[type="submit"]');
      if (submitButton && submitButton.disabled) return;

      const formData = new FormData(event.currentTarget);
      const payload = Object.fromEntries(formData.entries());
      try {
        setSubmitButtonState(submitButton, true, 'Creando...');
        await postJson('/api/solicitudes', payload);
        event.currentTarget.reset();
        const solicitudClienteNombre = document.getElementById('solicitudClienteNombre');
        const solicitudClienteSuggestions = document.getElementById('solicitudClienteSuggestions');
        if (solicitudClienteNombre) solicitudClienteNombre.value = '';
        if (solicitudClienteSuggestions) solicitudClienteSuggestions.innerHTML = '';
        showToast('Solicitud creada correctamente');
        await refreshData();
      } catch (error) {
        showToast(error.message, true);
      } finally {
        setSubmitButtonState(submitButton, false, 'Crear solicitud');
      }
    });
  }

  const planForm = document.getElementById('planForm');
  if (planForm) {
    planForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(event.currentTarget);
      const payload = Object.fromEntries(formData.entries());
      const planIdHidden = document.getElementById('planIdHidden');
      const planId = planIdHidden ? planIdHidden.value : '';

      try {
        const url = planId ? `/api/planes/${planId}` : '/api/planes';
        const method = planId ? 'PUT' : 'POST';
        const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'No se pudo guardar el plan');
        }
        event.currentTarget.reset();
        const planIdField = document.getElementById('planIdHidden');
        if (planIdField) planIdField.value = '';
        const planSubmitBtn = document.getElementById('planSubmitBtn');
        if (planSubmitBtn) planSubmitBtn.textContent = 'Crear plan';
        showToast(planId ? 'Plan actualizado correctamente' : 'Plan creado correctamente');
        await refreshData();
      } catch (error) {
        showToast(error.message, true);
      }
    });
  }

  const cancelPlanEditBtn = document.getElementById('cancelPlanEditBtn');
  if (cancelPlanEditBtn) {
    cancelPlanEditBtn.addEventListener('click', () => {
      const planFormElement = document.getElementById('planForm');
      if (planFormElement) planFormElement.reset();
      const planIdHidden = document.getElementById('planIdHidden');
      if (planIdHidden) planIdHidden.value = '';
      const planSubmitBtn = document.getElementById('planSubmitBtn');
      if (planSubmitBtn) planSubmitBtn.textContent = 'Crear plan';
    });
  }

  const planesList = document.getElementById('planesList');
  if (planesList) {
    planesList.addEventListener('click', async (event) => {
      const button = event.target.closest('.plan-edit-btn');
      if (!button) return;
      const planId = button.dataset.planId;
      const plan = planCatalog.find((item) => String(item.id) === String(planId));
      if (!plan) return;

      const planIdHidden = document.getElementById('planIdHidden');
      const planNombre = document.getElementById('planNombre');
      const planTipoServicio = document.getElementById('planTipoServicio');
      const planVelocidad = document.getElementById('planVelocidad');
      const planPrecio = document.getElementById('planPrecio');
      const planSubmitBtn = document.getElementById('planSubmitBtn');

      if (planIdHidden) planIdHidden.value = plan.id;
      if (planNombre) planNombre.value = plan.nombre;
      if (planTipoServicio) planTipoServicio.value = plan.tipoServicio;
      if (planVelocidad) planVelocidad.value = plan.velocidad;
      if (planPrecio) planPrecio.value = plan.precio;
      if (planSubmitBtn) planSubmitBtn.textContent = 'Guardar cambios';
      const adminTab = document.querySelector('[data-section="admin"]');
      if (adminTab) adminTab.click();
    });
  }

  const roleSelector = document.getElementById('roleSelector');
  if (roleSelector) {
    roleSelector.value = currentRole;
    roleSelector.addEventListener('change', () => {
      currentRole = normalizeRole(roleSelector.value);
      localStorage.setItem('ispRole', currentRole);
      applyRoleUI();
      showToast(`Rol activo: ${currentRole === 'super_admin' ? 'Super Admin' : 'Técnico'}`);
      refreshData();
    });
  }

  const servicioSelect = document.getElementById('serviciosActivacionSelect');
  if (servicioSelect) {
    servicioSelect.addEventListener('change', () => {
      const servicioId = Number(servicioSelect.value);
      const servicio = serviceCatalog.find((item) => item.id === servicioId);
      if (!servicio) {
        const servicioClienteNombre = document.getElementById('servicioClienteNombre');
        const servicioPlanNombre = document.getElementById('servicioPlanNombre');
        if (servicioClienteNombre) servicioClienteNombre.value = '';
        if (servicioPlanNombre) servicioPlanNombre.value = '';
        return;
      }

      const contrato = contractCatalog.find((item) => item.id === servicio.contratoId);
      const cliente = contrato ? clientCatalog.find((item) => item.id === contrato.clienteId) : null;
      const plan = planCatalog.find((item) => item.id === servicio.planId);
      const servicioClienteNombre = document.getElementById('servicioClienteNombre');
      const servicioPlanNombre = document.getElementById('servicioPlanNombre');
      const servicioEstadoActual = document.getElementById('servicioEstadoActual');
      if (servicioClienteNombre) servicioClienteNombre.value = cliente ? cliente.nombre : 'Sin cliente asociado';
      if (servicioPlanNombre) servicioPlanNombre.value = plan ? plan.nombre : 'Sin plan asociado';
      if (servicioEstadoActual) servicioEstadoActual.value = servicio.estado || 'pendiente';
    });
  }

  const activarServicioForm = document.getElementById('activarServicioForm');
  if (activarServicioForm) {
    activarServicioForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const servicioId = document.getElementById('serviciosActivacionSelect')?.value;
      if (!servicioId) {
        showToast('Selecciona un servicio para activar', true);
        return;
      }

      try {
        const response = await fetch(`/api/servicios/${servicioId}/activar`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Role': currentRole
          }
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'No se pudo activar el servicio');
        }
        showToast('Servicio activado correctamente');
        await refreshData();
      } catch (error) {
        showToast(error.message, true);
      }
    });
  }

  const clienteDocumentoSelect = document.getElementById('clienteDocumentoSelect');
  if (clienteDocumentoSelect) {
    clienteDocumentoSelect.addEventListener('change', (event) => {
      const documento = event.target.value;
      const client = clientCatalog.find((item) => String(item.documento) === String(documento));
      if (!client) return;

      const clienteIdHidden = document.getElementById('clienteIdHidden');
      const editarClienteNombre = document.getElementById('editarClienteNombre');
      const editarClienteDocumento = document.getElementById('editarClienteDocumento');
      const editarClienteTelefono = document.getElementById('editarClienteTelefono');
      const editarClienteEmail = document.getElementById('editarClienteEmail');
      const editarClienteDireccion = document.getElementById('editarClienteDireccion');
      const editarClienteEstado = document.getElementById('editarClienteEstado');
      const editarClienteFormElement = document.getElementById('editarClienteForm');

      if (clienteIdHidden) clienteIdHidden.value = client.id;
      if (editarClienteNombre) editarClienteNombre.value = client.nombre;
      if (editarClienteDocumento) editarClienteDocumento.value = client.documento;
      if (editarClienteTelefono) editarClienteTelefono.value = client.telefono;
      if (editarClienteEmail) editarClienteEmail.value = client.email;
      if (editarClienteDireccion) editarClienteDireccion.value = client.direccion || '';
      if (editarClienteEstado) editarClienteEstado.value = client.estado;
      if (editarClienteFormElement) editarClienteFormElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  const clientesList = document.getElementById('clientesList');
  if (clientesList) {
    clientesList.addEventListener('click', async (event) => {
      const actionButton = event.target.closest('.client-action-btn');
      if (actionButton) {
        const clientId = Number(actionButton.dataset.clientId);
        const action = actionButton.dataset.clientAction;
        const client = clientCatalog.find((item) => item.id === clientId);
        if (!client) return;

        const nextState = action === 'activate' ? 'activo' : 'inactivo';
        try {
          const response = await fetch(`/api/clientes/${clientId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-User-Role': currentRole },
            body: JSON.stringify({ ...client, estado: nextState })
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(data.message || 'No se pudo actualizar el estado del cliente');
          }
          showToast(`Cliente ${nextState === 'activo' ? 'activado' : 'desactivado'} correctamente`);
          await refreshData();
        } catch (error) {
          showToast(error.message, true);
        }
        return;
      }

      const editButton = event.target.closest('.client-edit-btn');
      if (!editButton) return;

      const clientId = Number(editButton.dataset.clientId);
      const client = clientCatalog.find((item) => item.id === clientId);
      if (!client) return;

      const select = document.getElementById('clienteDocumentoSelect');
      if (select) {
        select.value = client.documento;
      }
      const clienteIdHidden = document.getElementById('clienteIdHidden');
      const editarClienteNombre = document.getElementById('editarClienteNombre');
      const editarClienteDocumento = document.getElementById('editarClienteDocumento');
      const editarClienteTelefono = document.getElementById('editarClienteTelefono');
      const editarClienteEmail = document.getElementById('editarClienteEmail');
      const editarClienteDireccion = document.getElementById('editarClienteDireccion');
      const editarClienteEstado = document.getElementById('editarClienteEstado');
      const editarClienteFormElement = document.getElementById('editarClienteForm');

      if (clienteIdHidden) clienteIdHidden.value = client.id;
      if (editarClienteNombre) editarClienteNombre.value = client.nombre;
      if (editarClienteDocumento) editarClienteDocumento.value = client.documento;
      if (editarClienteTelefono) editarClienteTelefono.value = client.telefono;
      if (editarClienteEmail) editarClienteEmail.value = client.email;
      if (editarClienteDireccion) editarClienteDireccion.value = client.direccion || '';
      if (editarClienteEstado) editarClienteEstado.value = client.estado;
      if (editarClienteFormElement) editarClienteFormElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  const refreshDataBtn = document.getElementById('refreshDataBtn');
  if (refreshDataBtn) {
    refreshDataBtn.addEventListener('click', refreshData);
  }
}

if (bootstrapAuth()) {
  bindNavigation();
  bindForms();
  bindSuggestionInputs();
  bindContractSubmodules();
  bindSolicitudSubmodules();
  applyRoleUI();
  refreshData();
}
