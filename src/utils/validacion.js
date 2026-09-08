function validarCamposRequeridos(datos, campos) {
  const faltantes = campos.filter((campo) => {
    const valor = datos[campo];
    return valor === undefined || valor === null || String(valor).trim() === '';
  });

  if (faltantes.length) {
    throw new Error(`Campos obligatorios faltantes: ${faltantes.join(', ')}`);
  }
}

function validarNumeroPositivo(valor, campo) {
  const numero = Number(valor);

  if (!Number.isFinite(numero) || numero < 0) {
    throw new Error(`El campo ${campo} debe ser un número mayor o igual a cero`);
  }

  return numero;
}

module.exports = {
  validarCamposRequeridos,
  validarNumeroPositivo
};