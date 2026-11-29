// VISTA: pantalla de programación de viajes (tabla, filtros y formulario)
import { ESTADOS_VIAJE } from '../models/ProgramacionModel.js';

const ETIQUETA_ESTADO = Object.fromEntries(ESTADOS_VIAJE.map((e) => [e.valor, e.texto]));

const CAMPOS_FORM = [
    'conductor_id', 'vehiculo_id', 'ruta_id', 'fecha_salida',
    'hora_salida', 'fecha_estimada_llegada', 'observaciones'
];

const $ = (id) => document.getElementById(id);

function celda(texto, clase) {
    const td = document.createElement('td');
    td.textContent = texto;
    if (clase) td.className = clase;
    return td;
}

/** Rellena un <select> con un texto inicial y una lista de {valor, texto, deshabilitado}. */
function llenarSelect(select, placeholder, opciones) {
    select.innerHTML = '';
    const inicial = document.createElement('option');
    inicial.value = '';
    inicial.textContent = placeholder;
    select.appendChild(inicial);

    opciones.forEach((o) => {
        const op = document.createElement('option');
        op.value = o.valor;
        op.textContent = o.texto;
        op.disabled = !!o.deshabilitado;
        select.appendChild(op);
    });
}

export const ProgramacionesView = {
    // ---------- Avisos ----------
    mostrarAviso(texto, tipo) {
        const aviso = $('aviso');
        aviso.textContent = texto;
        aviso.className = 'aviso aviso--' + tipo;
        aviso.hidden = false;
    },

    ocultarAviso() {
        $('aviso').hidden = true;
    },

    // ---------- Listas desplegables (conductores, vehículos, rutas) ----------
    cargarOpciones({ conductores, vehiculos, rutas }) {
        const opConductores = conductores.map((c) => ({
            valor: c.id,
            texto: c.nombre_completo + ' · ' + c.documento + (c.estado === 'inactivo' ? ' (inactivo)' : ''),
            deshabilitado: c.estado === 'inactivo'
        }));
        const opVehiculos = vehiculos.map((v) => {
            const bloqueado = v.estado === 'mantenimiento' || v.estado === 'inactivo';
            return {
                valor: v.id,
                texto: v.placa + ' · ' + v.tipo_vehiculo + (bloqueado ? ' (' + v.estado + ')' : ''),
                deshabilitado: bloqueado
            };
        });
        const opRutas = rutas.map((r) => ({ valor: r.id, texto: r.nombre + ' · ' + r.distancia + ' km' }));

        // Formulario: lo no disponible aparece deshabilitado
        llenarSelect($('conductor_id'), 'Seleccione un conductor…', opConductores);
        llenarSelect($('vehiculo_id'), 'Seleccione un vehículo…', opVehiculos);
        llenarSelect($('ruta_id'), 'Seleccione una ruta…', opRutas);

        // Filtros: se puede buscar por cualquiera
        llenarSelect($('f-conductor'), 'Todos', opConductores.map((o) => ({ ...o, deshabilitado: false })));
        llenarSelect($('f-vehiculo'), 'Todos', opVehiculos.map((o) => ({ ...o, deshabilitado: false })));
    },

    // ---------- Filtros ----------
    leerFiltros() {
        return {
            conductor_id: $('f-conductor').value,
            vehiculo_id: $('f-vehiculo').value,
            estado: $('f-estado').value,
            fecha: $('f-fecha').value
        };
    },

    limpiarFiltros() {
        $('form-filtros').reset();
    },

    // ---------- Tabla ----------
    /**
     * @param {Array} programaciones
     * @param {{onReprogramar:Function}} acciones
     */
    renderTabla(programaciones, acciones) {
        const cuerpo = $('cuerpo-tabla');
        cuerpo.innerHTML = '';
        $('sin-resultados').hidden = programaciones.length > 0;
        $('tabla-programaciones').hidden = programaciones.length === 0;

        programaciones.forEach((p) => {
            const fila = document.createElement('tr');

            fila.append(
                celda(p.fecha_salida + ' · ' + p.hora_salida, 'nowrap'),
                celda(p.ruta || '(ruta eliminada)', 'ruta-nombre'),
                celda(p.conductor || '(sin datos)'),
                celda(p.vehiculo || '(sin datos)', 'placa'),
                celda(p.fecha_estimada_llegada, 'nowrap')
            );

            const tdEstado = document.createElement('td');
            const badge = document.createElement('span');
            badge.className = 'badge badge--' + p.estado;
            badge.textContent = ETIQUETA_ESTADO[p.estado] || p.estado;
            tdEstado.appendChild(badge);
            fila.appendChild(tdEstado);

            const tdAcciones = document.createElement('td');
            tdAcciones.className = 'acciones';

            if (p.estado === 'programado') {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'boton boton--secundario boton--chico';
                btn.textContent = 'Reprogramar';
                btn.addEventListener('click', () => acciones.onReprogramar(p));
                tdAcciones.appendChild(btn);
            } else {
                tdAcciones.textContent = '—';
            }
            fila.appendChild(tdAcciones);

            cuerpo.appendChild(fila);
        });
    },

    // ---------- Formulario (diálogo) ----------
    abrirFormulario(programacion) {
        this.limpiarErrores();
        $('form-programacion').reset();
        $('programacion-id').value = programacion ? programacion.id : '';
        $('titulo-dialogo').textContent = programacion ? 'Reprogramar viaje' : 'Programar viaje';

        // No se puede elegir una salida anterior a hoy
        $('fecha_salida').min = new Date().toLocaleDateString('sv-SE');

        if (programacion) {
            CAMPOS_FORM.forEach((campo) => {
                $(campo).value = programacion[campo] ?? '';
            });
        }

        $('dialogo-programacion').showModal();
        $('conductor_id').focus();
    },

    cerrarFormulario() {
        $('dialogo-programacion').close();
    },

    leerFormulario() {
        const datos = {};
        CAMPOS_FORM.forEach((campo) => {
            datos[campo] = $(campo).value.trim();
        });
        return { id: $('programacion-id').value, datos };
    },

    mostrarErrores(errores) {
        this.limpiarErrores();
        Object.entries(errores).forEach(([campo, mensaje]) => {
            const lugar = $('error-' + campo);
            if (lugar) lugar.textContent = mensaje;
        });
    },

    limpiarErrores() {
        document.querySelectorAll('.campo-error').forEach((e) => { e.textContent = ''; });
    },

    guardando(activo) {
        const boton = $('btn-guardar');
        boton.disabled = activo;
        boton.textContent = activo ? 'Guardando…' : 'Guardar';
    }
};
