// Punto de entrada de la aplicación.
// Esta API sirve como base educativa para el proyecto ISP y cada endpoint representa un servicio funcional.

const path = require('path');
const express = require('express');
const morgan = require('morgan');

const config = require('./config');
const { listarClientes, obtenerClientePorId, crearCliente, actualizarCliente } = require('./services/clientesService');
const { listarContratos, obtenerContratoPorId, crearContrato, actualizarContrato } = require('./services/contratosService');
const { listarPlanes, obtenerPlanPorId, crearPlan, actualizarPlan } = require('./services/planesService');
const { listarEquipos, obtenerEquipoPorId, crearEquipo } = require('./services/equiposService');
const { listarSolicitudes, crearSolicitud } = require('./services/solicitudesService');
const { listarServicios, obtenerServicioPorId, crearServicio, activarServicio } = require('./services/serviciosService');
const { listarAsignaciones, obtenerAsignacionPorId, crearAsignacion } = require('./services/asignacionesService');
const { listarSoporte, obtenerSoportePorId, crearSoporte } = require('./services/soporteService');
const { listarUsuarios, obtenerUsuarioPorId, crearUsuario } = require('./services/usuariosService');
const { listarHistorial, obtenerHistorialPorServicio, registrarEvento } = require('./services/historialService');
const { obtenerReporteOperativo } = require('./services/reportesService');

const app = express();
const port = config.port;

const ROLE_DEFINITIONS = {
  super_admin: {
    label: 'Super Admin',
    permisos: ['ver_todo', 'gestionar_clientes', 'gestionar_contratos', 'gestionar_planes', 'activar_servicios', 'ver_reportes']
  },
  tecnico: {
    label: 'Técnico',
    permisos: ['ver_dashboard', 'activar_servicios', 'ver_reportes']
  }
};

function normalizeRole(role) {
  const value = String(role || 'super_admin').trim().toLowerCase().replace(/\s+/g, '_');
  if (value === 'superadmin' || value === 'admin') {
    return 'super_admin';
  }
  if (value === 'tecnico' || value === 'technician') {
    return 'tecnico';
  }
  return 'super_admin';
}

function getRequestRole(req) {
  return normalizeRole(req.headers['x-user-role'] || req.query.role || 'super_admin');
}

const DEFAULT_ADMIN_USER = {
  id: 1,
  nombre: 'Administrador',
  email: 'user',
  rol: 'admin',
  password: 'Admin123'
};

function hasPermission(req, requiredPermission) {
  const role = getRequestRole(req);
  if (role === 'super_admin') {
    return true;
  }

  return Boolean(ROLE_DEFINITIONS[role]?.permisos?.includes(requiredPermission));
}

function requirePermission(req, res, permission, next) {
  if (!hasPermission(req, permission)) {
    return res.status(403).json({
      message: 'No tienes permisos suficientes para esta acción. Solo el Super Admin puede acceder a este módulo.'
    });
  }

  return next();
}

app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
app.use(express.json({ limit: config.jsonLimit }));
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, '../public')));

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'JSON inválido o malformado' });
  }

  return next(error);
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/login.html'));
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    message: 'Proyecto ISP ejecutándose correctamente',
    version: '1.0.0'
  });
});

app.post('/api/login', (req, res) => {
  const { user = '', password = '' } = req.body || {};
  const normalizedUser = String(user || '').trim().toLowerCase();
  const normalizedPassword = String(password || '').trim();

  const foundUser = require('./data/store').usuarios.find((usuario) => {
    const email = String(usuario.email || '').trim().toLowerCase();
    const nombre = String(usuario.nombre || '').trim().toLowerCase();
    return (email === normalizedUser || nombre === normalizedUser || email === 'user') && String(usuario.password || '').trim() === normalizedPassword;
  });

  if (!foundUser) {
    return res.status(401).json({ message: 'Credenciales inválidas. Usa user / Admin123' });
  }

  return res.json({
    ok: true,
    user: {
      id: foundUser.id,
      nombre: foundUser.nombre,
      email: foundUser.email,
      rol: foundUser.rol || 'admin'
    }
  });
});

app.get('/api/roles', (req, res) => {
  res.json(ROLE_DEFINITIONS);
});

// Servicio de clientes.
app.get('/api/clientes', (req, res) => {
  res.json(listarClientes());
});

app.get('/api/clientes/:id', (req, res) => {
  const cliente = obtenerClientePorId(req.params.id);

  if (!cliente) {
    return res.status(404).json({ message: 'Cliente no encontrado' });
  }

  return res.json(cliente);
});

app.post('/api/clientes', (req, res) => {
  if (!hasPermission(req, 'gestionar_clientes')) {
    return res.status(403).json({ message: 'No tienes permisos suficientes para crear clientes. Solo el Super Admin puede hacerlo.' });
  }

  try {
    const nuevoCliente = crearCliente(req.body);
    res.status(201).json(nuevoCliente);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/clientes/:id', (req, res) => {
  if (!hasPermission(req, 'gestionar_clientes')) {
    return res.status(403).json({ message: 'No tienes permisos suficientes para editar clientes. Solo el Super Admin puede hacerlo.' });
  }

  try {
    const clienteActualizado = actualizarCliente(req.params.id, req.body);
    res.json(clienteActualizado);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de contratos.
app.get('/api/contratos', (req, res) => {
  res.json(listarContratos());
});

app.get('/api/contratos/:id', (req, res) => {
  const contrato = obtenerContratoPorId(req.params.id);

  if (!contrato) {
    return res.status(404).json({ message: 'Contrato no encontrado' });
  }

  return res.json(contrato);
});

app.post('/api/contratos', (req, res) => {
  if (!hasPermission(req, 'gestionar_contratos')) {
    return res.status(403).json({ message: 'No tienes permisos suficientes para crear contratos. Solo el Super Admin puede hacerlo.' });
  }

  try {
    const nuevoContrato = crearContrato(req.body);
    res.status(201).json(nuevoContrato);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/contratos/:id', (req, res) => {
  if (!hasPermission(req, 'gestionar_contratos')) {
    return res.status(403).json({ message: 'No tienes permisos suficientes para editar contratos. Solo el Super Admin puede hacerlo.' });
  }

  try {
    const contratoActualizado = actualizarContrato(req.params.id, req.body);
    res.json(contratoActualizado);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de planes de servicio.
app.get('/api/planes', (req, res) => {
  res.json(listarPlanes());
});

app.get('/api/planes/:id', (req, res) => {
  const plan = obtenerPlanPorId(req.params.id);

  if (!plan) {
    return res.status(404).json({ message: 'Plan no encontrado' });
  }

  return res.json(plan);
});

app.post('/api/planes', (req, res) => {
  if (!hasPermission(req, 'gestionar_planes')) {
    return res.status(403).json({ message: 'No tienes permisos suficientes para crear planes. Solo el Super Admin puede hacerlo.' });
  }

  try {
    const nuevoPlan = crearPlan(req.body);
    res.status(201).json(nuevoPlan);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.put('/api/planes/:id', (req, res) => {
  if (!hasPermission(req, 'gestionar_planes')) {
    return res.status(403).json({ message: 'No tienes permisos suficientes para editar planes. Solo el Super Admin puede hacerlo.' });
  }

  try {
    const planActualizado = actualizarPlan(req.params.id, req.body);
    res.json(planActualizado);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de inventario y equipos.
app.get('/api/equipos', (req, res) => {
  res.json(listarEquipos());
});

app.get('/api/equipos/estado', (req, res) => {
  const { equipos } = require('./data/store');
  const porEstado = Object.values(
    equipos.reduce((acc, equipo) => {
      acc[equipo.estado] = acc[equipo.estado] || { estado: equipo.estado, cantidad: 0 };
      acc[equipo.estado].cantidad += 1;
      return acc;
    }, {})
  );

  res.json(porEstado);
});

app.get('/api/equipos/:id', (req, res) => {
  const equipo = obtenerEquipoPorId(req.params.id);

  if (!equipo) {
    return res.status(404).json({ message: 'Equipo no encontrado' });
  }

  return res.json(equipo);
});

app.post('/api/equipos', (req, res) => {
  try {
    const nuevoEquipo = crearEquipo(req.body);
    res.status(201).json(nuevoEquipo);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de solicitudes / soporte.
app.get('/api/solicitudes', (req, res) => {
  res.json(listarSolicitudes());
});

app.post('/api/solicitudes', (req, res) => {
  try {
    const nuevaSolicitud = crearSolicitud(req.body);
    res.status(201).json(nuevaSolicitud);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de servicios y contratos asociados.
app.get('/api/servicios', (req, res) => {
  res.json(listarServicios());
});

app.get('/api/servicios/:id', (req, res) => {
  const servicio = obtenerServicioPorId(req.params.id);

  if (!servicio) {
    return res.status(404).json({ message: 'Servicio no encontrado' });
  }

  return res.json(servicio);
});

app.post('/api/servicios', (req, res) => {
  try {
    const nuevoServicio = crearServicio(req.body);
    res.status(201).json(nuevoServicio);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

app.post('/api/servicios/:id/activar', (req, res) => {
  if (!hasPermission(req, 'activar_servicios')) {
    return res.status(403).json({ message: 'No tienes permiso para activar servicios. El técnico puede activar solo servicios asociados a contratos válidos.' });
  }

  try {
    const servicioActivado = activarServicio(req.params.id);
    res.json(servicioActivado);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de asignación de equipos a servicios.
app.get('/api/asignaciones', (req, res) => {
  res.json(listarAsignaciones());
});

app.get('/api/asignaciones/:id', (req, res) => {
  const asignacion = obtenerAsignacionPorId(req.params.id);

  if (!asignacion) {
    return res.status(404).json({ message: 'Asignación no encontrada' });
  }

  return res.json(asignacion);
});

app.post('/api/asignaciones', (req, res) => {
  try {
    const nuevaAsignacion = crearAsignacion(req.body);
    res.status(201).json(nuevaAsignacion);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de soporte y gestión de solicitudes.
app.get('/api/soporte', (req, res) => {
  res.json(listarSoporte());
});

app.get('/api/soporte/:id', (req, res) => {
  const soporte = obtenerSoportePorId(req.params.id);

  if (!soporte) {
    return res.status(404).json({ message: 'Solicitud no encontrada' });
  }

  return res.json(soporte);
});

app.post('/api/soporte', (req, res) => {
  try {
    const nuevaSolicitud = crearSoporte(req.body);
    res.status(201).json(nuevaSolicitud);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de usuarios y roles.
app.get('/api/usuarios', (req, res) => {
  res.json(listarUsuarios());
});

app.get('/api/usuarios/:id', (req, res) => {
  const usuario = obtenerUsuarioPorId(req.params.id);

  if (!usuario) {
    return res.status(404).json({ message: 'Usuario no encontrado' });
  }

  return res.json(usuario);
});

app.post('/api/usuarios', (req, res) => {
  try {
    const nuevoUsuario = crearUsuario(req.body);
    res.status(201).json(nuevoUsuario);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de trazabilidad.
app.get('/api/historial', (req, res) => {
  res.json(listarHistorial());
});

app.get('/api/historial/:servicioId', (req, res) => {
  const historialServicio = obtenerHistorialPorServicio(req.params.servicioId);

  if (!historialServicio.length) {
    return res.status(404).json({ message: 'No existe historial para ese servicio' });
  }

  return res.json(historialServicio);
});

app.post('/api/historial', (req, res) => {
  try {
    const nuevoEvento = registrarEvento(req.body);
    res.status(201).json(nuevoEvento);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Servicio de reportes operativos.
app.get('/api/reportes/operativos', (req, res) => {
  res.json(obtenerReporteOperativo());
});

app.get('/api/reportes/inventario', (req, res) => {
  const { equipos } = require('./data/store');
  const totalEquipos = equipos.length;
  const disponibles = equipos.filter((equipo) => equipo.estado === 'disponible').length;
  const asignados = equipos.filter((equipo) => equipo.estado === 'asignado').length;
  const enReparacion = equipos.filter((equipo) => equipo.estado === 'en_reparacion').length;

  res.json({
    totalEquipos,
    disponibles,
    asignados,
    enReparacion,
    stockCritico: disponibles <= 1
  });
});

app.get('/api/equipos/estado', (req, res) => {
  const { equipos } = require('./data/store');
  const porEstado = Object.values(
    equipos.reduce((acc, equipo) => {
      acc[equipo.estado] = acc[equipo.estado] || { estado: equipo.estado, cantidad: 0 };
      acc[equipo.estado].cantidad += 1;
      return acc;
    }, {})
  );

  res.json(porEstado);
});

app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

app.use((error, req, res, next) => {
  console.error('Error interno del servidor:', error.message);
  res.status(500).json({ message: 'Error interno del servidor' });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Servidor ISP escuchando en http://localhost:${port}`);
  });
}

module.exports = app;
