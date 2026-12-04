# Lista de pruebas de punta a punta

Marca cada punto al probarlo. Antes de empezar: MySQL encendido, la base `db_logistica` importada (`database/schema.sql` del backend), `php verificar_entorno.php` sin `[FALLA]`,
los 5 servicios iniciados y el frontend abierto con Live Server (usuario `admin` / `admin123`).

> Cada usuario tiene **un solo token**: si entras con `admin` en el navegador y también en REST Client, el
> segundo login invalida el primero. Usa `admin` en el navegador y `logistica` en `pruebas_api.http`.

## 1. Sesión
- [ ] Login con `admin` / `admin123` entra al panel.
- [ ] Login con contraseña incorrecta muestra "Credenciales incorrectas".
- [ ] Login con campos vacíos muestra el aviso sin llamar al servidor.
- [ ] El panel muestra los 5 servicios en verde y las 4 cifras del resumen.
- [ ] **Cerrar sesión** devuelve al login; abrir `conductores.html` directamente redirige al login.

## 2. Conductores
- [ ] La lista muestra a Carlos y a Andrés.
- [ ] Crear con datos válidos lo agrega a la tabla.
- [ ] Guardar vacío, con documento no numérico, correo inválido o licencia vencida muestra errores bajo cada campo.
- [ ] Repetir documento, licencia o correo muestra "Ya existe…" bajo el campo.
- [ ] Editar y cambiar el estado desde la lista funcionan.
- [ ] Filtrar por documento, licencia y estado funciona; **Limpiar** vuelve a mostrar todos.
- [ ] Eliminar un conductor nuevo funciona; eliminar a Carlos responde que tiene viajes asociados.

## 3. Vehículos
- [ ] La lista muestra ABC123 y XYZ789.
- [ ] Crear con placa en minúsculas la guarda en mayúsculas.
- [ ] Placa repetida y capacidad 0 muestran su error.
- [ ] Filtrar por placa, tipo y estado funciona.
- [ ] Cambiar un vehículo a **Mantenimiento** y volver a **Disponible** funciona.
- [ ] Eliminar un vehículo nuevo funciona; eliminar ABC123 responde que tiene viajes asociados.

## 4. Rutas
- [ ] La lista muestra Bogota → Medellin y Tunja → Bogota.
- [ ] Crear una ruta nueva; repetirla (incluso con otra mayúscula o tilde) da "Ya existe una ruta…".
- [ ] Distancia 0 y destino igual al origen dan error.
- [ ] Buscar por ciudad encuentra rutas por origen **o** destino.
- [ ] Eliminar la ruta nueva funciona; eliminar Bogota → Medellin responde que tiene viajes.

## 5. Programación de viajes
- [ ] Programar un viaje a futuro (conductor, vehículo, ruta, fechas) lo agrega a la tabla.
- [ ] Programar el mismo conductor en fechas que se cruzan muestra el error bajo **Conductor**; lo mismo con el vehículo.
- [ ] Un vehículo en mantenimiento aparece deshabilitado en la lista; un conductor inactivo también.
- [ ] Fecha de salida pasada y llegada anterior a la salida dan error.
- [ ] La licencia de Andrés (vence 2026-12-15) no permite viajes posteriores a esa fecha.
- [ ] **Reprogramar** un viaje programado cambia sus datos; los viajes ya iniciados no muestran el botón.
- [ ] Los filtros por conductor, vehículo, estado y fecha funcionan.

## 6. Viajes y seguimiento
Usa dos viajes que hayas programado tú (no el viaje 1 del script, cuyo historial de ejemplo es incoherente).
- [ ] **Iniciar** el primer viaje lo pasa a "En tránsito"; en Conductores y Vehículos, el conductor y el vehículo quedan "En ruta".
- [ ] Iniciar un viaje cuyo conductor ya está en ruta da un error.
- [ ] **Novedad** de tipo Retraso pasa el viaje a "Retrasado"; una de tipo Incidente u Observación no cambia el estado.
- [ ] **Historial** muestra todos los eventos en orden, con su tipo de novedad.
- [ ] **Finalizar** lo pasa a "Finalizado" y libera al conductor y al vehículo ("Disponible").
- [ ] **Cancelar** el segundo viaje sin motivo da error; con motivo lo cancela.
- [ ] Un viaje cancelado o finalizado ya no ofrece Iniciar, Novedad, Finalizar ni Cancelar.
- [ ] El panel refleja los cambios en el resumen (programados, en curso).

## 7. Casos límite
- [ ] Apagar `ms-conductores` y abrir **Programación**: aparece el aviso de que no se pudieron cargar las listas, sin romper la pantalla.
- [ ] Apagar un servicio y volver al panel: ese servicio aparece en rojo ("Sin respuesta").
- [ ] Iniciar sesión con `admin` en otra pestaña y volver a la primera: al hacer cualquier acción, te lleva al login con un aviso azul que explica que la sesión terminó.

## 8. Repositorios
- [ ] `git status` no muestra `vendor/`, `composer.lock` ni `.env`.
- [ ] Hay un commit del día en cada repositorio, con el formato `Usuario: [mensaje]`.
- [ ] Un clon limpio de cada repositorio se levanta siguiendo solo el README.
