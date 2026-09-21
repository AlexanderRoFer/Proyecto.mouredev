// Servicio de solicitudes y soporte.
// Aquí se gestionan instalaciones, mantenimientos y fallas reportadas por el cliente.

const { solicitudes } = require('../data/store');
const { requirePositiveInteger, normalizeState, sanitizeText } = require('../utils/validacion');

function listarSolicitudes() {
  return solicitudes;
}

function crearSolicitud(solicitud = {}) {
  const clienteId = requirePositiveInteger(solicitud.clienteId, 'clienteId');
  const tipo = sanitizeText(solicitud.tipo, { fieldName: 'tipo', maxLength: 40 });
  const prioridad = normalizeState(solicitud.prioridad || 'media', ['alta', 'media', 'baja'], 'media');
  const estado = normalizeState(solicitud.estado || 'abierta', ['abierta', 'en_proceso', 'cerrada', 'pendiente'], 'abierta');
  const descripcion = sanitizeText(solicitud.descripcion || '', { fieldName: 'descripcion', maxLength: 250, allowEmpty: true });

  const nuevaSolicitud = {
    id: solicitudes.length ? solicitudes[solicitudes.length - 1].id + 1 : 1,
    clienteId,
    tipo,
    prioridad,
    estado,
    descripcion
  };

  solicitudes.push(nuevaSolicitud);
  return nuevaSolicitud;
}

module.exports = {
  listarSolicitudes,
  crearSolicitud
};
