// Servicio de asignaciones de equipos.
// Esta lógica relaciona un servicio, un equipo y el cliente al que se le entrega el hardware.

const { asignaciones, servicios, equipos, clientes } = require('../data/store');

function listarAsignaciones() {
  return asignaciones;
}

function obtenerAsignacionPorId(id) {
  return asignaciones.find((asignacion) => asignacion.id === Number(id));
}

function crearAsignacion(asignacion) {
  const servicioExiste = servicios.some((servicio) => servicio.id === Number(asignacion.servicioId));
  const equipo = equipos.find((item) => item.id === Number(asignacion.equipoId));
  const clienteExiste = clientes.some((cliente) => cliente.id === Number(asignacion.clienteId));

  if (!servicioExiste) {
    throw new Error('El servicio indicado no existe');
  }

  if (!equipo) {
    throw new Error('El equipo indicado no existe');
  }

  if (equipo.estado !== 'disponible') {
    throw new Error('El equipo no está disponible para asignación');
  }

  if (!clienteExiste) {
    throw new Error('El cliente indicado no existe');
  }

  const nuevaAsignacion = {
    id: asignaciones.length ? asignaciones[asignaciones.length - 1].id + 1 : 1,
    servicioId: Number(asignacion.servicioId),
    equipoId: Number(asignacion.equipoId),
    clienteId: Number(asignacion.clienteId),
    estado: asignacion.estado || 'asignado',
    fechaAsignacion: asignacion.fechaAsignacion || new Date().toISOString().slice(0, 10)
  };

  asignaciones.push(nuevaAsignacion);
  equipo.estado = 'asignado';
  equipo.clienteId = nuevaAsignacion.clienteId;
  return nuevaAsignacion;
}

function desasignarEquipo(id) {
  const asignacion = obtenerAsignacionPorId(id);

  if (!asignacion) {
    throw new Error('Asignación no encontrada');
  }

  const equipo = equipos.find((item) => item.id === asignacion.equipoId);
  if (equipo) {
    equipo.estado = 'disponible';
    equipo.clienteId = null;
  }

  asignacion.estado = 'devuelto';
  return asignacion;
}

module.exports = {
  listarAsignaciones,
  obtenerAsignacionPorId,
  crearAsignacion,
  desasignarEquipo
};
