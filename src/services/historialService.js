// Servicio de trazabilidad o historial del servicio.
// Registra eventos importantes de cada conexión, instalación o mantenimiento.

const { historial } = require('../data/store');
const { requirePositiveInteger, ensureDate, sanitizeText } = require('../utils/validacion');

function listarHistorial() {
  return historial;
}

function obtenerHistorialPorServicio(servicioId) {
  return historial.filter((registro) => registro.servicioId === Number(servicioId));
}

function registrarEvento(evento = {}) {
  const servicioId = requirePositiveInteger(evento.servicioId, 'servicioId');
  const eventoNombre = sanitizeText(evento.evento, { fieldName: 'evento', maxLength: 80 });
  const fecha = ensureDate(evento.fecha || new Date().toISOString().slice(0, 10), 'fecha');
  const responsable = sanitizeText(evento.responsable || 'Sistema', { fieldName: 'responsable', maxLength: 80, allowEmpty: true });
  const detalle = sanitizeText(evento.detalle || '', { fieldName: 'detalle', maxLength: 250, allowEmpty: true });

  const nuevoEvento = {
    id: historial.length ? historial[historial.length - 1].id + 1 : 1,
    servicioId,
    evento: eventoNombre,
    fecha,
    responsable,
    detalle
  };

  historial.push(nuevoEvento);
  return nuevoEvento;
}

module.exports = {
  listarHistorial,
  obtenerHistorialPorServicio,
  registrarEvento
};
