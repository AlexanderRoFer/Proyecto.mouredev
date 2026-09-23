const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../src/app');

test('GET /health responde con ok true', async () => {
  const response = await request(app).get('/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.ok, true);
});

test('GET /api/clientes devuelve lista de clientes', async () => {
  const response = await request(app).get('/api/clientes');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
});

test('GET /api/reportes/operativos devuelve métricas básicas', async () => {
  const response = await request(app).get('/api/reportes/operativos');
  assert.equal(response.status, 200);
  assert.ok(response.body.totalClientes >= 0);
  assert.ok(response.body.totalSolicitudes >= 0);
});

test('GET /api/planes devuelve planes disponibles', async () => {
  const response = await request(app).get('/api/planes');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
  assert.ok(response.body.length >= 1);
});

test('GET /api/usuarios devuelve usuarios del sistema', async () => {
  const response = await request(app).get('/api/usuarios');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
});

test('GET /api/historial devuelve trazabilidad del servicio', async () => {
  const response = await request(app).get('/api/historial');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
});

test('GET /api/servicios devuelve servicios asociados a contratos', async () => {
  const response = await request(app).get('/api/servicios');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
  assert.ok(response.body.length >= 1);
});

test('POST /api/servicios crea un nuevo servicio para un contrato', async () => {
  const response = await request(app)
    .post('/api/servicios')
    .send({
      contratoId: 1,
      planId: 1,
      tipo: 'internet',
      estado: 'activo'
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.tipo, 'internet');
  assert.equal(response.body.estado, 'activo');
});

test('GET /api/asignaciones devuelve asignaciones actuales', async () => {
  const response = await request(app).get('/api/asignaciones');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
});

test('POST /api/asignaciones crea una asignación de equipo a servicio', async () => {
  const response = await request(app)
    .post('/api/asignaciones')
    .send({
      servicioId: 1,
      equipoId: 2,
      clienteId: 1,
      estado: 'asignado'
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.servicioId, 1);
  assert.equal(response.body.equipoId, 2);
  assert.equal(response.body.estado, 'asignado');
});

test('GET /api/soporte devuelve solicitudes registradas', async () => {
  const response = await request(app).get('/api/soporte');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
});

test('POST /api/soporte crea una solicitud de soporte', async () => {
  const response = await request(app)
    .post('/api/soporte')
    .send({
      clienteId: 1,
      tipo: 'instalacion',
      prioridad: 'alta',
      estado: 'abierta',
      descripcion: 'Instalación de internet en nueva sede.'
    });

  assert.equal(response.status, 201);
  assert.equal(response.body.tipo, 'instalacion');
  assert.equal(response.body.clienteId, 1);
  assert.equal(response.body.estado, 'abierta');
});

test('GET /api/reportes/inventario devuelve métricas de equipos y stock', async () => {
  const response = await request(app).get('/api/reportes/inventario');
  assert.equal(response.status, 200);
  assert.ok(response.body.totalEquipos >= 0);
  assert.ok(response.body.disponibles >= 0);
});

test('GET /api/equipos/estado devuelve equipos por estado', async () => {
  const response = await request(app).get('/api/equipos/estado');
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body));
});

test('POST /api/clientes rechaza payloads con HTML o campos vacíos', async () => {
  const response = await request(app)
    .post('/api/clientes')
    .send({
      nombre: '<script>alert(1)</script>',
      documento: '',
      telefono: '3001112233',
      email: 'ana@empresa.com',
      direccion: 'Calle 1'
    });

  assert.equal(response.status, 400);
  assert.match(response.body.message, /nombre|documento/i);
});

test('POST /api/clientes rechaza documentos duplicados', async () => {
  const response = await request(app)
    .post('/api/clientes')
    .send({
      nombre: 'Cliente duplicado',
      documento: '1010101010',
      telefono: '3005557788',
      email: 'duplicado@empresa.com',
      direccion: 'Calle 99'
    });

  assert.equal(response.status, 400);
  assert.match(response.body.message, /documento|duplicado/i);
});

test('POST /api/servicios rechaza contratos o planes no válidos', async () => {
  const response = await request(app)
    .post('/api/servicios')
    .send({
      contratoId: 999,
      planId: 1,
      tipo: 'internet',
      estado: 'activo'
    });

  assert.equal(response.status, 400);
  assert.match(response.body.message, /contrato/i);
});

test('PUT /api/clientes/:id actualiza los datos y el estado del cliente', async () => {
  const response = await request(app)
    .put('/api/clientes/1')
    .send({
      nombre: 'Ana Gómez Actualizada',
      documento: '1010101010',
      telefono: '3100000000',
      email: 'ana.nueva@empresa.com',
      direccion: 'Nueva dirección',
      estado: 'inactivo'
    });

  assert.equal(response.status, 200);
  assert.equal(response.body.nombre, 'Ana Gómez Actualizada');
  assert.equal(response.body.estado, 'inactivo');
});

test('GET /api/roles devuelve los roles permitidos del sistema', async () => {
  const response = await request(app).get('/api/roles');

  assert.equal(response.status, 200);
  assert.ok(response.body.super_admin);
  assert.ok(response.body.tecnico);
  assert.ok(Array.isArray(response.body.super_admin.permisos));
  assert.ok(Array.isArray(response.body.tecnico.permisos));
});

test('POST /api/servicios/1/activar permite al técnico activar un servicio asociado a contrato y plan', async () => {
  const response = await request(app)
    .post('/api/servicios/1/activar')
    .set('X-User-Role', 'tecnico');

  assert.equal(response.status, 200);
  assert.equal(response.body.estado, 'activo');
  assert.equal(response.body.clienteId, 1);
});

test('POST /api/planes rechaza creación por técnico', async () => {
  const response = await request(app)
    .post('/api/planes')
    .set('X-User-Role', 'tecnico')
    .send({
      nombre: 'Plan técnico',
      tipoServicio: 'internet',
      precio: 150000,
      velocidad: '500 Mbps'
    });

  assert.equal(response.status, 403);
  assert.match(response.body.message, /permiso|acceso|super admin/i);
});
