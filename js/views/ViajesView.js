// VISTA: pantalla de viajes y seguimiento (tabla, filtros y ventanas de acción)
import { ESTADOS_VIAJE } from '../models/ProgramacionModel.js';

const ETIQUETA_ESTADO = Object.fromEntries(ESTADOS_VIAJE.map((e) => [e.valor, e.texto]));

const $ = (id) => document.getElementById(id);

function celda(texto, clase) {
    const td = document.createElement('td');
    td.textContent = texto;
    if (clase) td.className = clase;
    return td;
}

function boton(texto, clase, alHacerClic) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'boton boton--chico ' + clase;
    b.textContent = texto;
    b.addEventListener('click', alHacerClic);
    return b;
}

function badge(estado) {
    const span = document.createElement('span');
    span.className = 'badge badge--' + estado;
    span.textContent = ETIQUETA_ESTADO[estado] || estado;
    return span;
}

export const ViajesView = {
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

    // ---------- Filtros ----------
    leerFiltros() {
        return { estado: $('f-estado').value, fecha: $('f-fecha').value };
    },

    limpiarFiltros() {
        $('form-filtros').reset();
    },

    // ---------- Tabla ----------
    /**
     * @param {Array} viajes
     * @param {{onIniciar,onNovedad,onFinalizar,onCancelar,onHistorial:Function}} acciones
     */
    renderTabla(viajes, acciones) {
        const cuerpo = $('cuerpo-tabla');
        cuerpo.innerHTML = '';
        $('sin-resultados').hidden = viajes.length > 0;
        $('tabla-viajes').hidden = viajes.length === 0;

        viajes.forEach((v) => {
            const fila = document.createElement('tr');

            fila.append(
                celda(v.fecha_salida + ' · ' + v.hora_salida, 'nowrap'),
                celda(v.ruta || '(ruta eliminada)', 'ruta-nombre'),
                celda(v.conductor || '(sin datos)'),
                celda(v.vehiculo || '(sin datos)', 'placa')
            );

            const tdEstado = document.createElement('td');
            tdEstado.appendChild(badge(v.estado));
            fila.appendChild(tdEstado);

            // Las acciones disponibles dependen del estado del viaje
            const tdAcciones = document.createElement('td');
            tdAcciones.className = 'acciones';

            if (v.estado === 'programado') {
                tdAcciones.append(boton('Iniciar', '', () => acciones.onIniciar(v)));
            }
            if (v.estado === 'en_transito' || v.estado === 'retrasado') {
                tdAcciones.append(
                    boton('Novedad', 'boton--secundario', () => acciones.onNovedad(v)),
                    boton('Finalizar', '', () => acciones.onFinalizar(v))
                );
            }
            if (['programado', 'en_transito', 'retrasado'].includes(v.estado)) {
                tdAcciones.append(boton('Cancelar', 'boton--peligro', () => acciones.onCancelar(v)));
            }
            tdAcciones.append(boton('Historial', 'boton--secundario', () => acciones.onHistorial(v)));

            fila.appendChild(tdAcciones);
            cuerpo.appendChild(fila);
        });
    },

    // ---------- Ventana: registrar novedad ----------
    abrirNovedad(viaje) {
        this.limpiarErrores();
        $('form-novedad').reset();
        $('novedad-viaje').textContent = viaje.ruta + ' · ' + viaje.vehiculo;
        $('dialogo-novedad').showModal();
        $('tipo_novedad').focus();
    },

    cerrarNovedad() {
        $('dialogo-novedad').close();
    },

    leerNovedad() {
        return { tipo: $('tipo_novedad').value, descripcion: $('descripcion_novedad').value.trim() };
    },

    // ---------- Ventana: motivo (finalizar / cancelar) ----------
    /** @param {{titulo:string, ayuda:string, boton:string, obligatorio:boolean, peligro:boolean}} cfg */
    abrirMotivo(viaje, cfg) {
        this.limpiarErrores();
        $('form-motivo').reset();
        $('motivo-titulo').textContent = cfg.titulo;
        $('motivo-viaje').textContent = viaje.ruta + ' · ' + viaje.vehiculo;
        $('motivo-etiqueta').textContent = cfg.ayuda;
        $('btn-confirmar-motivo').textContent = cfg.boton;
        $('btn-confirmar-motivo').className = 'boton ' + (cfg.peligro ? 'boton--peligro-solido' : '');
        $('dialogo-motivo').showModal();
        $('motivo-texto').focus();
    },

    cerrarMotivo() {
        $('dialogo-motivo').close();
    },

    leerMotivo() {
        return $('motivo-texto').value.trim();
    },

    // ---------- Ventana: historial ----------
    mostrarHistorial(viaje, historial) {
        $('historial-viaje').textContent = viaje.ruta + ' · ' + viaje.vehiculo + ' · ' + viaje.fecha_salida;

        const lista = $('historial-lista');
        lista.innerHTML = '';

        if (historial.length === 0) {
            const vacio = document.createElement('li');
            vacio.className = 'historial__vacio';
            vacio.textContent = 'Este viaje aún no tiene registros de seguimiento.';
            lista.appendChild(vacio);
        }

        historial.forEach((e) => {
            const item = document.createElement('li');

            const fecha = document.createElement('span');
            fecha.className = 'historial__fecha';
            fecha.textContent = e.fecha + ' · ' + e.hora;

            const encabezado = document.createElement('div');
            encabezado.className = 'historial__encabezado';
            encabezado.appendChild(badge(e.estado));

            if (e.tipo_texto) {
                const tipo = document.createElement('span');
                tipo.className = 'etiqueta-tipo';
                tipo.textContent = e.tipo_texto;
                encabezado.appendChild(tipo);
            }

            const texto = document.createElement('p');
            texto.className = 'historial__texto';
            texto.textContent = e.descripcion || '—';

            item.append(fecha, encabezado, texto);
            lista.appendChild(item);
        });

        $('dialogo-historial').showModal();
    },

    cerrarHistorial() {
        $('dialogo-historial').close();
    },

    // ---------- Errores de formulario ----------
    mostrarErrores(errores) {
        this.limpiarErrores();
        Object.entries(errores).forEach(([campo, mensaje]) => {
            const lugar = $('error-' + campo);
            if (lugar) lugar.textContent = mensaje;
        });
    },

    limpiarErrores() {
        document.querySelectorAll('.campo-error').forEach((e) => { e.textContent = ''; });
    }
};
