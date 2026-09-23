// Servicio para gestionar la lógica de clientes.
// Este servicio encapsula las reglas del negocio de clientes como:
// - consultar clientes
// - crear nuevos registros
// - filtrar por estado

const { clientes } = require('../data/store');
const { sanitizeText, sanitizeDocument, sanitizePhone, sanitizeEmail, normalizeState } = require('../utils/validacion');

function listarClientes() {
  return clientes;
}

function obtenerClientePorId(id) {
  return clientes.find((cliente) => cliente.id === Number(id));
}

function obtenerClientePorDocumento(documento) {
  if (documento === undefined || documento === null || documento === '') {
    return undefined;
  }

  const documentoNormalizado = sanitizeDocument(documento);
  return clientes.find((cliente) => cliente.documento === documentoNormalizado);
}

function crearCliente(cliente = {}) {
  const nombre = sanitizeText(cliente.nombre, { fieldName: 'nombre', maxLength: 80 });
  const documento = sanitizeDocument(cliente.documento);
  const telefono = sanitizePhone(cliente.telefono);
  const email = sanitizeEmail(cliente.email);
  const direccion = sanitizeText(cliente.direccion || '', { fieldName: 'direccion', maxLength: 150, allowEmpty: true });
  const estado = normalizeState(cliente.estado, ['activo', 'pendiente', 'inactivo'], 'activo');

  const clienteDuplicado = clientes.find((item) => item.documento === documento);
  if (clienteDuplicado) {
    throw new Error('El documento ya está registrado para otro cliente');
  }

  const nuevoCliente = {
    id: clientes.length ? clientes[clientes.length - 1].id + 1 : 1,
    nombre,
    documento,
    telefono,
    email,
    direccion,
    estado
  };

  clientes.push(nuevoCliente);
  return nuevoCliente;
}

function actualizarCliente(id, cliente = {}) {
  const clienteActual = obtenerClientePorId(id);
  if (!clienteActual) {
    throw new Error('Cliente no encontrado');
  }

  const nombre = sanitizeText(cliente.nombre ?? clienteActual.nombre, { fieldName: 'nombre', maxLength: 80 });
  const documento = sanitizeDocument(cliente.documento ?? clienteActual.documento);
  const telefono = sanitizePhone(cliente.telefono ?? clienteActual.telefono);
  const email = sanitizeEmail(cliente.email ?? clienteActual.email);
  const direccion = sanitizeText(cliente.direccion ?? clienteActual.direccion ?? '', { fieldName: 'direccion', maxLength: 150, allowEmpty: true });
  const estado = normalizeState(cliente.estado ?? clienteActual.estado, ['activo', 'pendiente', 'inactivo'], 'activo');

  const clienteDuplicado = clientes.find((item) => item.documento === documento && item.id !== Number(id));
  if (clienteDuplicado) {
    throw new Error('El documento ya está registrado para otro cliente');
  }

  clienteActual.nombre = nombre;
  clienteActual.documento = documento;
  clienteActual.telefono = telefono;
  clienteActual.email = email;
  clienteActual.direccion = direccion;
  clienteActual.estado = estado;

  return clienteActual;
}

module.exports = {
  listarClientes,
  obtenerClientePorId,
  obtenerClientePorDocumento,
  crearCliente,
  actualizarCliente
};
