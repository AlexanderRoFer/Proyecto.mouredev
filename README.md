# Proyecto ISP - Paso a paso

Este repositorio funciona como base de trabajo para la primera etapa de un sistema de gestión operativa para una empresa de telecomunicaciones.

## Objetivo

Desarrollar una versión funcional inicial con:

- gestión de clientes
- contratos y planes
- inventario de equipos
- solicitudes de instalación y mantenimiento
- reportes operativos básicos

## Estructura del proyecto

- `docs/diagramas.md`: diagramas de negocio y arquitectura
- `src/app.js`: punto de entrada del backend
- `src/services/`: lógica de negocio por dominio
- `src/data/store.js`: datos en memoria para simular la base de datos
- `public/`: dashboard operativo servido por Express
- `docs/api.md`: rutas disponibles y operaciones de estado
- `docs/database.sql`: esquema inicial para migración a PostgreSQL
- `test/`: pruebas mínimas de verificación

## Pasos de ejecución

### Paso 1: diagramas y análisis

Revisa el archivo `docs/diagramas.md` para entender:

- entidades del negocio
- flujo de instalación
- relación entre clientes, contratos, servicios y equipos

### Paso 2: levantar el proyecto

```bash
npm install
npm start
```

La interfaz y API quedan disponibles en:

- http://localhost:3000/
- http://localhost:3000/health
- http://localhost:3000/api/clientes
- http://localhost:3000/api/contratos
- http://localhost:3000/api/equipos
- http://localhost:3000/api/solicitudes
- http://localhost:3000/api/reportes/operativos

Para ejecutar las pruebas:

```bash
npm test
npm audit
```

### Paso 3: ejecutar pruebas

```bash
npm test
```

## Servicios incluidos

### Clientes
Gestiona información personal, ubicación y contacto de cada cliente.

### Contratos
Asocia clientes con planes y servicios activos.

### Inventario
Controla equipos, disponibilidad y asignación.

### Solicitudes
Mantiene instalaciones, mantenimientos y fallas.

### Reportes
Entrega métricas operativas clave para el negocio.

### Operacion
El backend permite cambiar estados de contratos, servicios, equipos y solicitudes. Tambien permite devolver una asignacion y liberar el equipo para inventario.

## Siguiente evolución sugerida

El almacenamiento actual sigue siendo temporal y vive en memoria. La siguiente etapa de produccion debe incluir:

- persistencia real en PostgreSQL
- autenticación JWT
- documentación Swagger
- permisos por rol
- despliegue con Vercel/Render
