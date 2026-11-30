// CONTROLADOR: viajes y seguimiento (viajes.html)
import { protegerPagina } from './SesionGuard.js';
import { ViajeModel } from '../models/ViajeModel.js';
import { ViajesView as Vista } from '../views/ViajesView.js';

const usuario = await protegerPagina('viajes');

if (usuario) {
    document.body.classList.remove('cargando');

    /** Viaje y acción que esperan confirmación en la ventana de motivo. */
    let pendiente = null;

    const acciones = {
        onIniciar: iniciar,
        onNovedad: (viaje) => {
            pendiente = viaje;
            Vista.abrirNovedad(viaje);
        },
        onFinalizar: (viaje) => {
            pendiente = { viaje, tipo: 'finalizar' };
            Vista.abrirMotivo(viaje, {
                titulo: 'Finalizar viaje',
                ayuda: 'Observaciones finales (opcional)',
                boton: 'Finalizar viaje',
                obligatorio: false,
                peligro: false
            });
        },
        onCancelar: (viaje) => {
            pendiente = { viaje, tipo: 'cancelar' };
            Vista.abrirMotivo(viaje, {
                titulo: 'Cancelar viaje',
                ayuda: 'Motivo de la cancelación',
                boton: 'Cancelar viaje',
                obligatorio: true,
                peligro: true
            });
        },
        onHistorial: verHistorial
    };

    async function cargarLista() {
        const res = await ViajeModel.listar(Vista.leerFiltros());
        if (!res.ok) {
            Vista.mostrarAviso(res.mensaje, 'error');
            return;
        }
        Vista.renderTabla(res.data, acciones);
    }

    function resultado(res, textoExito) {
        Vista.mostrarAviso(res.ok ? textoExito : res.mensaje, res.ok ? 'exito' : 'error');
    }

    async function iniciar(viaje) {
        if (!confirm('¿Iniciar el viaje ' + viaje.ruta + ' con el vehículo ' + viaje.vehiculo + '?')) return;
        Vista.ocultarAviso();
        const res = await ViajeModel.iniciar(viaje.id);
        resultado(res, 'Viaje iniciado.');
        await cargarLista();
    }

    async function verHistorial(viaje) {
        const res = await ViajeModel.seguimiento(viaje.id);
        if (!res.ok) {
            Vista.mostrarAviso(res.mensaje, 'error');
            return;
        }
        Vista.mostrarHistorial(res.data.viaje, res.data.historial);
    }

    async function guardarNovedad(evento) {
        evento.preventDefault();
        const datos = Vista.leerNovedad();

        const errores = ViajeModel.validarNovedad(datos);
        if (Object.keys(errores).length > 0) {
            Vista.mostrarErrores(errores);
            return;
        }

        const res = await ViajeModel.registrarNovedad(pendiente.id, datos.tipo, datos.descripcion);

        if (!res.ok) {
            if (res.errores) Vista.mostrarErrores(res.errores);
            else { Vista.cerrarNovedad(); resultado(res, ''); }
            return;
        }

        Vista.cerrarNovedad();
        resultado(res, 'Novedad registrada.');
        await cargarLista();
    }

    async function confirmarMotivo(evento) {
        evento.preventDefault();
        const texto = Vista.leerMotivo();
        const { viaje, tipo } = pendiente;

        if (tipo === 'cancelar' && texto === '') {
            Vista.mostrarErrores({ motivo: 'Indique el motivo' });
            return;
        }

        const res = tipo === 'cancelar'
            ? await ViajeModel.cancelar(viaje.id, texto)
            : await ViajeModel.finalizar(viaje.id, texto);

        if (!res.ok && res.errores) {
            Vista.mostrarErrores({ motivo: res.errores.novedad || res.mensaje });
            return;
        }

        Vista.cerrarMotivo();
        resultado(res, tipo === 'cancelar' ? 'Viaje cancelado.' : 'Viaje finalizado.');
        await cargarLista();
    }

    document.getElementById('form-novedad').addEventListener('submit', guardarNovedad);
    document.getElementById('btn-cancelar-novedad').addEventListener('click', () => Vista.cerrarNovedad());

    document.getElementById('form-motivo').addEventListener('submit', confirmarMotivo);
    document.getElementById('btn-cancelar-motivo').addEventListener('click', () => Vista.cerrarMotivo());

    document.getElementById('btn-cerrar-historial').addEventListener('click', () => Vista.cerrarHistorial());

    document.getElementById('form-filtros').addEventListener('submit', (e) => {
        e.preventDefault();
        Vista.ocultarAviso();
        cargarLista();
    });
    document.getElementById('btn-limpiar').addEventListener('click', () => {
        Vista.limpiarFiltros();
        cargarLista();
    });

    await cargarLista();
}
