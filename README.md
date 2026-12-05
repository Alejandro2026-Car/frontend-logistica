# frontend-logistica

Frontend de **LogiTrans Express** con HTML5, CSS3 y JavaScript Vanilla (módulos ES, sin frameworks), organizado en **MVC**.

## Requisitos

- El **backend** (`backend-logistica`) instalado, con la base de datos `db_logistica` importada y los 5 microservicios encendidos (puertos 8001 a 8005).
- Un navegador actual (Chrome, Edge o Firefox).
- **VS Code con la extensión Live Server**, o PHP para usar el servidor integrado.

## Primer uso

1. Encender MySQL y los microservicios (ver el README del backend).
2. Abrir el frontend (sección *Ejecutar*).
3. Entrar con `admin` / `admin123` (o `logistica` / `logistica123`).
4. El panel debe mostrar los 5 servicios en verde. Si alguno aparece en rojo ("Sin respuesta"), ese servicio no está encendido.

## Solución de problemas

| Síntoma | Causa y solución |
|---|---|
| Página en blanco o errores de módulos en la consola (`F12`) | Se abrió el HTML con doble clic. Use Live Server o `php -S localhost:5500`. |
| "No se pudo conectar con el servicio de …" | Ese microservicio no está encendido, o su puerto no coincide con `js/config.js`. |
| Vuelve al login con un aviso azul | La sesión terminó: venció o se inició con el mismo usuario en otro lugar. |
| Las listas de Programación salen vacías | Faltan `ms-conductores`, `ms-vehiculos` o `ms-rutas`. |

## Ejecutar

Abrir la carpeta con VS Code y usar **Live Server** (clic derecho en `index.html` → *Open with Live Server*),
o bien `php -S localhost:5500` dentro de esta carpeta.
Los módulos ES **no funcionan abriendo el archivo con doble clic** (`file://`); hay que servirlo por HTTP.

Las direcciones de los microservicios se configuran en `js/config.js`.

## Arquitectura MVC

```
*.html                  Estructura de cada pantalla
css/styles.css          Estilos
js/
├── config.js           URLs de los servicios
├── services/           Acceso a fetch y al localStorage (ApiService, AlmacenSesion)
├── models/             MODELO: datos, validaciones y llamadas a la API
│   ├── SesionModel.js · ServicioModel.js · ConductorModel.js · VehiculoModel.js · RutaModel.js · ProgramacionModel.js · ViajeModel.js · ResumenModel.js
├── views/              VISTA: pintar y leer el DOM (nada de fetch aquí)
│   ├── BarraView.js · LoginView.js · DashboardView.js · ConductoresView.js · VehiculosView.js · RutasView.js · ProgramacionesView.js · ViajesView.js
└── controllers/        CONTROLADOR: conecta eventos → modelo → vista
    ├── LoginController.js · DashboardController.js · ConductoresController.js · VehiculosController.js · RutasController.js · ProgramacionesController.js · ViajesController.js · SesionGuard.js
```

Flujo: el usuario actúa en la **vista** → el **controlador** captura el evento → pide datos al **modelo** →
el modelo consulta al microservicio → el controlador entrega el resultado a la **vista** para mostrarlo.

## Pruebas

Lista de comprobación de punta a punta en [docs/pruebas.md](docs/pruebas.md).

## Cumplimiento del enunciado (sección 9)

| Requisito del frontend | Dónde |
|---|---|
| Consumir APIs REST con `fetch` | `js/services/ApiService.js` |
| Formularios dinámicos | Ventanas de formulario de cada módulo (`js/views/*View.js`), con listas que se llenan desde la API |
| Mensajes de éxito y de error | Avisos de cada pantalla y errores bajo cada campo (`aviso`, `campo-error`) |
| Manejar la autenticación y almacenar el token | `js/models/SesionModel.js` y `js/services/AlmacenSesion.js` (`localStorage`); `SesionGuard.js` protege las páginas |
| Renderizar la información de las APIs | Tablas, panel y línea de tiempo en `js/views` |
| Navegación entre módulos | `js/views/BarraView.js` |
| Validar información básica en el cliente | Método `validar` de cada modelo (`js/models`) |
| Estados visuales de viajes y programación | Etiquetas de color por estado (`.badge--*` en `css/styles.css`) |

El detalle de los endpoints y de los requisitos del backend está en `backend-logistica` (`ENDPOINTS.md` y `CUMPLIMIENTO.md`).

## Avance

- [x] Login y cierre de sesión contra ms-auth
- [x] Panel con el resumen operativo (conductores, vehículos y viajes) y el estado de los 5 microservicios
- [x] Conductores: listar, buscar, crear, editar, cambiar estado y eliminar
- [x] Vehículos: listar, buscar, crear, editar, cambiar estado y eliminar
- [x] Rutas: listar, buscar por ciudad, crear, editar y eliminar
- [x] Programación de viajes: programar, consultar con filtros y reprogramar
- [x] Viajes y seguimiento: iniciar, registrar novedades, finalizar, cancelar y consultar el historial
