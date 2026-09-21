function sanitizeText(value, { fieldName = 'campo', maxLength = 200, allowEmpty = false } = {}) {
  if (value === undefined || value === null) {
    if (allowEmpty) return '';
    throw new Error(`El campo ${fieldName} es obligatorio`);
  }

  const text = String(value).trim();

  if (!text && allowEmpty) {
    return '';
  }

  if (!text) {
    throw new Error(`El campo ${fieldName} es obligatorio`);
  }

  if (/<[a-z][\s\S]*>/i.test(text)) {
    throw new Error(`El campo ${fieldName} no puede contener etiquetas HTML o scripts`);
  }

  if (text.length > maxLength) {
    throw new Error(`El campo ${fieldName} excede la longitud máxima permitida`);
  }

  return text.replace(/\s+/g, ' ');
}

function requirePositiveInteger(value, fieldName) {
  const numericValue = Number(value);

  if (!Number.isInteger(numericValue) || numericValue <= 0) {
    throw new Error(`El campo ${fieldName} debe ser un número entero positivo`);
  }

  return numericValue;
}

function sanitizeEmail(value) {
  const email = sanitizeText(value, { fieldName: 'email', maxLength: 120 });
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    throw new Error('El campo email no tiene un formato válido');
  }

  return email.toLowerCase();
}

function normalizeState(value, allowedStates, defaultState) {
  const state = sanitizeText(value ?? defaultState, {
    fieldName: 'estado',
    maxLength: 30,
    allowEmpty: true
  }).toLowerCase();

  if (!allowedStates.includes(state)) {
    throw new Error(`El estado no es válido. Valores permitidos: ${allowedStates.join(', ')}`);
  }

  return state;
}

function ensureDate(value, fieldName = 'fecha') {
  const date = sanitizeText(value, { fieldName, maxLength: 20 });
  const regex = /^\d{4}-\d{2}-\d{2}$/;

  if (!regex.test(date)) {
    throw new Error(`El campo ${fieldName} debe tener formato YYYY-MM-DD`);
  }

  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error(`El campo ${fieldName} no es una fecha válida`);
  }

  return date;
}

function sanitizeDocument(value) {
  const document = sanitizeText(value, { fieldName: 'documento', maxLength: 30 }).replace(/[^0-9]/g, '');

  if (document.length < 6) {
    throw new Error('El documento debe tener al menos 6 dígitos');
  }

  return document;
}

function sanitizePhone(value) {
  const phone = sanitizeText(value, { fieldName: 'telefono', maxLength: 20 }).replace(/[^0-9+]/g, '');

  if (phone.length < 7) {
    throw new Error('El teléfono no es válido');
  }

  return phone;
}

module.exports = {
  sanitizeText,
  requirePositiveInteger,
  sanitizeEmail,
  normalizeState,
  ensureDate,
  sanitizeDocument,
  sanitizePhone
};
