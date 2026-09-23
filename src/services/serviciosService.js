// Servicio de servicios asociados a clientes y contratos.
// Este módulo conecta el plan, el contrato y el estado de cada servicio activo o pendiente.

const { servicios, contratos, planes, clientes } = require('../data/store');
const { requirePositiveInteger, ensureDate, normalizeState, sanitizeText } = require('../utils/validacion');

function listarServicios() {
  return servicios;
}

function obtenerServicioPorId(id) {
  return servicios.find((servicio) => servicio.id === Number(id));
}

function crearServicio(servicio = {}) {
  const contratoId = requirePositiveInteger(servicio.contratoId, 'contratoId');
  const planId = requirePositiveInteger(servicio.planId, 'planId');
  const contratoExiste = contratos.some((contrato) => contrato.id === contratoId);
  const planExiste = planes.some((plan) => plan.id === planId);

  if (!contratoExiste) {
    throw new Error('El contrato indicado no existe');
  }

  if (!planExiste) {
    throw new Error('El plan indicado no existe');
  }

  const tipo = sanitizeText(servicio.tipo, { fieldName: 'tipo', maxLength: 40 });
  const estado = normalizeState(servicio.estado, ['activo', 'pendiente', 'suspendido', 'cancelado'], 'pendiente');
  const fechaInicio = ensureDate(servicio.fechaInicio || new Date().toISOString().slice(0, 10), 'fechaInicio');

  const nuevoServicio = {
    id: servicios.length ? servicios[servicios.length - 1].id + 1 : 1,
    contratoId,
    planId,
    tipo,
    estado,
    fechaInicio
  };

  servicios.push(nuevoServicio);
  return nuevoServicio;
}

function activarServicio(id) {
  const servicio = obtenerServicioPorId(id);

  if (!servicio) {
    throw new Error('Servicio no encontrado');
  }

  const contrato = contratos.find((item) => item.id === servicio.contratoId);
  const plan = planes.find((item) => item.id === servicio.planId);

  if (!contrato) {
    throw new Error('El servicio no tiene un contrato asociado válido');
  }

  if (!plan) {
    throw new Error('El servicio no tiene un plan asociado válido');
  }

  const cliente = clientes.find((item) => item.id === contrato.clienteId);

  servicio.estado = 'activo';
  servicio.clienteId = contrato.clienteId;
  servicio.clienteNombre = cliente ? cliente.nombre : null;
  servicio.planNombre = plan.nombre;
  servicio.fechaActivacion = new Date().toISOString().slice(0, 10);

  return servicio;
}

module.exports = {
  listarServicios,
  obtenerServicioPorId,
  crearServicio,
  activarServicio
};
