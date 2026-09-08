// Servicio para gestionar la lógica de clientes.
// Este servicio encapsula las reglas del negocio de clientes como:
// - consultar clientes
// - crear nuevos registros
// - filtrar por estado

const { clientes } = require('../data/store');
const { validarCamposRequeridos } = require('../utils/validacion');

function listarClientes() {
  return clientes;
}

function obtenerClientePorId(id) {
  return clientes.find((cliente) => cliente.id === Number(id));
}

function crearCliente(cliente) {
  validarCamposRequeridos(cliente, ['nombre', 'documento', 'telefono', 'email']);

  const documentoExiste = clientes.some((item) => item.documento === cliente.documento);
  if (documentoExiste) {
    throw new Error('Ya existe un cliente con ese documento');
  }

  const nuevoCliente = {
    id: clientes.length ? clientes[clientes.length - 1].id + 1 : 1,
    nombre: cliente.nombre,
    documento: cliente.documento,
    telefono: cliente.telefono,
    email: cliente.email,
    direccion: cliente.direccion || '',
    estado: cliente.estado || 'activo'
  };

  clientes.push(nuevoCliente);
  return nuevoCliente;
}

module.exports = {
  listarClientes,
  obtenerClientePorId,
  crearCliente
};
