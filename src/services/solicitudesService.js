// Servicio de solicitudes y soporte.
// Aquí se gestionan instalaciones, mantenimientos y fallas reportadas por el cliente.

const { solicitudes } = require('../data/store');

function listarSolicitudes() {
  return solicitudes;
}

function crearSolicitud(solicitud) {
  const nuevaSolicitud = {
    id: solicitudes.length ? solicitudes[solicitudes.length - 1].id + 1 : 1,
    clienteId: Number(solicitud.clienteId),
    tipo: solicitud.tipo,
    prioridad: solicitud.prioridad || 'media',
    estado: solicitud.estado || 'abierta',
    descripcion: solicitud.descripcion || ''
  };

  solicitudes.push(nuevaSolicitud);
  return nuevaSolicitud;
}

function actualizarEstadoSolicitud(id, estado) {
  const solicitud = solicitudes.find((item) => item.id === Number(id));
  const estadosPermitidos = ['abierta', 'en_proceso', 'resuelta', 'cerrada'];

  if (!solicitud) {
    throw new Error('Solicitud no encontrada');
  }

  if (!estadosPermitidos.includes(estado)) {
    throw new Error('El estado de la solicitud no es válido');
  }

  solicitud.estado = estado;
  return solicitud;
}

module.exports = {
  listarSolicitudes,
  crearSolicitud,
  actualizarEstadoSolicitud
};
