// Servicio de soporte y gestión de solicitudes.
// Aquí se registran las solicitudes de instalación, mantenimiento y fallas.

const { soporte, clientes } = require('../data/store');
const { requirePositiveInteger, normalizeState, sanitizeText } = require('../utils/validacion');

function listarSoporte() {
  return soporte;
}

function obtenerSoportePorId(id) {
  return soporte.find((item) => item.id === Number(id));
}

function crearSoporte(solicitud = {}) {
  const clienteId = requirePositiveInteger(solicitud.clienteId, 'clienteId');
  const clienteExiste = clientes.some((cliente) => cliente.id === clienteId);

  if (!clienteExiste) {
    throw new Error('El cliente indicado no existe');
  }

  const tiposPermitidos = ['instalacion', 'mantenimiento', 'falla', 'revision'];
  const tipo = sanitizeText(solicitud.tipo, { fieldName: 'tipo', maxLength: 40 });
  if (!tiposPermitidos.includes(tipo)) {
    throw new Error('El tipo de solicitud no es válido');
  }

  const prioridad = normalizeState(solicitud.prioridad || 'media', ['alta', 'media', 'baja'], 'media');
  const estado = normalizeState(solicitud.estado || 'abierta', ['abierta', 'en_proceso', 'cerrada', 'pendiente'], 'abierta');
  const descripcion = sanitizeText(solicitud.descripcion || '', { fieldName: 'descripcion', maxLength: 250, allowEmpty: true });

  const nuevaSolicitud = {
    id: soporte.length ? soporte[soporte.length - 1].id + 1 : 1,
    clienteId,
    tipo,
    prioridad,
    estado,
    descripcion
  };

  soporte.push(nuevaSolicitud);
  return nuevaSolicitud;
}

module.exports = {
  listarSoporte,
  obtenerSoportePorId,
  crearSoporte
};
