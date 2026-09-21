// Servicio de planes de servicio.
// Define la oferta comercial que puede asociarse a un contrato.

const { planes } = require('../data/store');
const { sanitizeText } = require('../utils/validacion');

function listarPlanes() {
  return planes;
}

function obtenerPlanPorId(id) {
  return planes.find((plan) => plan.id === Number(id));
}

function crearPlan(plan = {}) {
  const nombre = sanitizeText(plan.nombre, { fieldName: 'nombre', maxLength: 60 });
  const tipoServicio = sanitizeText(plan.tipoServicio, { fieldName: 'tipoServicio', maxLength: 40 });
  const precio = Number(plan.precio);

  if (!Number.isFinite(precio) || precio < 0) {
    throw new Error('El precio del plan debe ser un número válido y no negativo');
  }

  const velocidad = sanitizeText(plan.velocidad || 'N/A', { fieldName: 'velocidad', maxLength: 30, allowEmpty: true });

  const nuevoPlan = {
    id: planes.length ? planes[planes.length - 1].id + 1 : 1,
    nombre,
    tipoServicio,
    precio,
    velocidad
  };

  planes.push(nuevoPlan);
  return nuevoPlan;
}

module.exports = {
  listarPlanes,
  obtenerPlanPorId,
  crearPlan
};
