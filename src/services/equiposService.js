// Servicio de inventario y equipos.
// Este módulo controla disponibilidad y asignación de equipos al cliente y servicio.

const { equipos } = require('../data/store');
const { sanitizeText, normalizeState, requirePositiveInteger } = require('../utils/validacion');

function listarEquipos() {
  return equipos;
}

function obtenerEquipoPorId(id) {
  return equipos.find((equipo) => equipo.id === Number(id));
}

function crearEquipo(equipo = {}) {
  const tipo = sanitizeText(equipo.tipo, { fieldName: 'tipo', maxLength: 40 });
  const marca = sanitizeText(equipo.marca, { fieldName: 'marca', maxLength: 40 });
  const modelo = sanitizeText(equipo.modelo, { fieldName: 'modelo', maxLength: 60 });
  const serial = sanitizeText(equipo.serial, { fieldName: 'serial', maxLength: 40 });
  const estado = normalizeState(equipo.estado, ['disponible', 'asignado', 'en_reparacion'], 'disponible');
  const clienteId = equipo.clienteId === null || equipo.clienteId === undefined ? null : requirePositiveInteger(equipo.clienteId, 'clienteId');

  const nuevoEquipo = {
    id: equipos.length ? equipos[equipos.length - 1].id + 1 : 1,
    tipo,
    marca,
    modelo,
    serial,
    estado,
    clienteId
  };

  equipos.push(nuevoEquipo);
  return nuevoEquipo;
}

module.exports = {
  listarEquipos,
  obtenerEquipoPorId,
  crearEquipo
};
