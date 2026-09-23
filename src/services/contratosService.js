// Servicio de contratos.
// Aquí se centraliza la lógica relacionada con la contratación de servicios.

const { contratos, planes } = require('../data/store');
const { requirePositiveInteger, ensureDate, normalizeState, sanitizeText } = require('../utils/validacion');
const { obtenerClientePorDocumento } = require('./clientesService');

function listarContratos() {
  return contratos;
}

function obtenerContratoPorId(id) {
  return contratos.find((contrato) => contrato.id === Number(id));
}

function crearContrato(contrato = {}) {
  const plan = planes.find((item) => item.id === Number(contrato.planId));

  if (!plan) {
    throw new Error('El plan indicado no existe');
  }

  const planId = requirePositiveInteger(contrato.planId, 'planId');
  const fechaInicio = ensureDate(contrato.fechaInicio, 'fechaInicio');
  const fechaFin = ensureDate(contrato.fechaFin, 'fechaFin');
  const estado = normalizeState(contrato.estado, ['activo', 'pendiente', 'cancelado'], 'pendiente');

  let clienteId = contrato.clienteId;
  const documentoCliente = contrato.clienteDocumento || contrato.documentoCliente;

  if (documentoCliente) {
    const cliente = obtenerClientePorDocumento(documentoCliente);
    if (!cliente) {
      throw new Error('El cliente indicado no existe');
    }
    clienteId = cliente.id;
  }

  const clienteValidado = requirePositiveInteger(clienteId, 'clienteId');

  if (new Date(`${fechaFin}T00:00:00`) < new Date(`${fechaInicio}T00:00:00`)) {
    throw new Error('La fecha de fin no puede ser menor a la fecha de inicio');
  }

  const nuevoContrato = {
    id: contratos.length ? contratos[contratos.length - 1].id + 1 : 1,
    clienteId: clienteValidado,
    planId,
    fechaInicio,
    fechaFin,
    estado
  };

  contratos.push(nuevoContrato);
  return nuevoContrato;
}

function actualizarContrato(id, contrato = {}) {
  const contratoActual = obtenerContratoPorId(id);
  if (!contratoActual) {
    throw new Error('Contrato no encontrado');
  }

  const plan = planes.find((item) => item.id === Number(contrato.planId ?? contratoActual.planId));
  if (!plan) {
    throw new Error('El plan indicado no existe');
  }

  const planId = requirePositiveInteger(contrato.planId ?? contratoActual.planId, 'planId');
  const fechaInicio = ensureDate(contrato.fechaInicio ?? contratoActual.fechaInicio, 'fechaInicio');
  const fechaFin = ensureDate(contrato.fechaFin ?? contratoActual.fechaFin, 'fechaFin');
  const estado = normalizeState(contrato.estado ?? contratoActual.estado, ['activo', 'pendiente', 'cancelado'], 'pendiente');

  let clienteId = contrato.clienteId ?? contratoActual.clienteId;
  const documentoCliente = contrato.clienteDocumento || contrato.documentoCliente;

  if (documentoCliente) {
    const cliente = obtenerClientePorDocumento(documentoCliente);
    if (!cliente) {
      throw new Error('El cliente indicado no existe');
    }
    clienteId = cliente.id;
  }

  const clienteValidado = requirePositiveInteger(clienteId, 'clienteId');

  if (new Date(`${fechaFin}T00:00:00`) < new Date(`${fechaInicio}T00:00:00`)) {
    throw new Error('La fecha de fin no puede ser menor a la fecha de inicio');
  }

  contratoActual.clienteId = clienteValidado;
  contratoActual.planId = planId;
  contratoActual.fechaInicio = fechaInicio;
  contratoActual.fechaFin = fechaFin;
  contratoActual.estado = estado;

  return contratoActual;
}

module.exports = {
  listarContratos,
  obtenerContratoPorId,
  crearContrato,
  actualizarContrato
};
