// Servicio de usuarios y roles.
// Permite gestionar accesos y responsabilidades dentro del sistema.

const { usuarios } = require('../data/store');
const { sanitizeText, sanitizeEmail, normalizeState } = require('../utils/validacion');

function listarUsuarios() {
  return usuarios;
}

function obtenerUsuarioPorId(id) {
  return usuarios.find((usuario) => usuario.id === Number(id));
}

function crearUsuario(usuario = {}) {
  const nombre = sanitizeText(usuario.nombre, { fieldName: 'nombre', maxLength: 80 });
  const rol = normalizeState(usuario.rol || 'operador', ['admin', 'tecnico', 'operador', 'ventas'], 'operador');
  const email = sanitizeEmail(usuario.email);
  const estado = normalizeState(usuario.estado || 'activo', ['activo', 'inactivo'], 'activo');

  const nuevoUsuario = {
    id: usuarios.length ? usuarios[usuarios.length - 1].id + 1 : 1,
    nombre,
    rol,
    email,
    estado
  };

  usuarios.push(nuevoUsuario);
  return nuevoUsuario;
}

module.exports = {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario
};
