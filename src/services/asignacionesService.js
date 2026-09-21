// Servicio de asignaciones de equipos.
// Esta lógica relaciona un servicio, un equipo y el cliente al que se le entrega el hardware.

const { asignaciones, servicios, equipos, clientes } = require('../data/store');
const { requirePositiveInteger, ensureDate, normalizeState } = require('../utils/validacion');

function listarAsignaciones() {
  return asignaciones;
}

function obtenerAsignacionPorId(id) {
  return asignaciones.find((asignacion) => asignacion.id === Number(id));
}

function crearAsignacion(asignacion = {}) {
  const servicioId = requirePositiveInteger(asignacion.servicioId, 'servicioId');
  const equipoId = requirePositiveInteger(asignacion.equipoId, 'equipoId');
  const clienteId = requirePositiveInteger(asignacion.clienteId, 'clienteId');
  const servicioExiste = servicios.some((servicio) => servicio.id === servicioId);
  const equipoExiste = equipos.some((equipo) => equipo.id === equipoId);
  const clienteExiste = clientes.some((cliente) => cliente.id === clienteId);

  if (!servicioExiste) {
    throw new Error('El servicio indicado no existe');
  }

  if (!equipoExiste) {
    throw new Error('El equipo indicado no existe');
  }

  if (!clienteExiste) {
    throw new Error('El cliente indicado no existe');
  }

  const estado = normalizeState(asignacion.estado || 'asignado', ['asignado', 'pendiente', 'devuelto'], 'asignado');
  const fechaAsignacion = ensureDate(asignacion.fechaAsignacion || new Date().toISOString().slice(0, 10), 'fechaAsignacion');

  const nuevaAsignacion = {
    id: asignaciones.length ? asignaciones[asignaciones.length - 1].id + 1 : 1,
    servicioId,
    equipoId,
    clienteId,
    estado,
    fechaAsignacion
  };

  asignaciones.push(nuevaAsignacion);
  return nuevaAsignacion;
}

module.exports = {
  listarAsignaciones,
  obtenerAsignacionPorId,
  crearAsignacion
};
