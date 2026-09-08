CREATE TABLE clientes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  documento VARCHAR(40) NOT NULL UNIQUE,
  telefono VARCHAR(40) NOT NULL,
  email VARCHAR(160) NOT NULL,
  direccion VARCHAR(240),
  estado VARCHAR(20) NOT NULL DEFAULT 'activo',
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE planes_servicio (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  tipo_servicio VARCHAR(30) NOT NULL,
  precio NUMERIC(12, 2) NOT NULL CHECK (precio >= 0),
  velocidad VARCHAR(40),
  estado VARCHAR(20) NOT NULL DEFAULT 'activo'
);

CREATE TABLE contratos (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  plan_id INTEGER NOT NULL REFERENCES planes_servicio(id),
  fecha_inicio DATE NOT NULL,
  fecha_fin DATE NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente'
);

CREATE TABLE equipos (
  id SERIAL PRIMARY KEY,
  tipo VARCHAR(40) NOT NULL,
  marca VARCHAR(80) NOT NULL,
  modelo VARCHAR(80) NOT NULL,
  serial VARCHAR(100) NOT NULL UNIQUE,
  estado VARCHAR(30) NOT NULL DEFAULT 'disponible',
  cliente_id INTEGER REFERENCES clientes(id)
);

CREATE TABLE servicios (
  id SERIAL PRIMARY KEY,
  contrato_id INTEGER NOT NULL REFERENCES contratos(id),
  plan_id INTEGER NOT NULL REFERENCES planes_servicio(id),
  tipo VARCHAR(30) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente',
  fecha_inicio DATE NOT NULL
);

CREATE TABLE solicitudes (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  tipo VARCHAR(30) NOT NULL,
  prioridad VARCHAR(20) NOT NULL DEFAULT 'media',
  estado VARCHAR(20) NOT NULL DEFAULT 'abierta',
  descripcion TEXT,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
