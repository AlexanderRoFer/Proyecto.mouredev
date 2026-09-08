# API del proyecto ISP

## Ejecucion

```bash
npm install
npm test
npm start
```

La interfaz queda disponible en `http://localhost:3000/`.

## Salud y reportes

- `GET /health`
- `GET /api/reportes/operativos`
- `GET /api/reportes/inventario`
- `GET /api/equipos/estado`

## Recursos

Los recursos principales tienen consulta por lista, consulta por identificador y creacion cuando aplica:

- `/api/clientes`
- `/api/contratos`
- `/api/planes`
- `/api/equipos`
- `/api/servicios`
- `/api/asignaciones`
- `/api/solicitudes`
- `/api/soporte`
- `/api/usuarios`
- `/api/historial`

## Operaciones de estado

- `PATCH /api/contratos/:id/estado` con `{ "estado": "activo" }`
- `PATCH /api/servicios/:id/estado` con `{ "estado": "suspendido" }`
- `PATCH /api/equipos/:id/estado` con `{ "estado": "en_reparacion" }`
- `PATCH /api/solicitudes/:id/estado` con `{ "estado": "resuelta" }`
- `DELETE /api/asignaciones/:id` devuelve el equipo al inventario.

Los errores de validacion responden con estado HTTP `400`. Un recurso inexistente responde con `404`.
