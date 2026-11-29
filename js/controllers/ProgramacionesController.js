// CONTROLADOR: programación de viajes (programaciones.html)
import { protegerPagina } from './SesionGuard.js';
import { ProgramacionModel } from '../models/ProgramacionModel.js';
import { ConductorModel } from '../models/ConductorModel.js';
import { VehiculoModel } from '../models/VehiculoModel.js';
import { RutaModel } from '../models/RutaModel.js';
import { ProgramacionesView as Vista } from '../views/ProgramacionesView.js';

const usuario = await protegerPagina('programacion');

if (usuario) {
    document.body.classList.remove('cargando');

    const acciones = {
        onReprogramar: (programacion) => Vista.abrirFormulario(programacion)
    };

    /** Trae conductores, vehículos y rutas (de sus 3 microservicios) para las listas desplegables. */
    async function cargarCatalogos() {
        const [conductores, vehiculos, rutas] = await Promise.all([
            ConductorModel.listar(),
            VehiculoModel.listar(),
            RutaModel.listar()
        ]);

        const fallo = [conductores, vehiculos, rutas].find((r) => !r.ok);
        if (fallo) {
            Vista.mostrarAviso('No se pudieron cargar todas las listas: ' + fallo.mensaje, 'error');
        }

        Vista.cargarOpciones({
            conductores: conductores.ok ? conductores.data : [],
            vehiculos: vehiculos.ok ? vehiculos.data : [],
            rutas: rutas.ok ? rutas.data : []
        });
    }

    async function cargarLista() {
        const res = await ProgramacionModel.listar(Vista.leerFiltros());
        if (!res.ok) {
            Vista.mostrarAviso(res.mensaje, 'error');
            return;
        }
        Vista.renderTabla(res.data, acciones);
    }

    async function guardar(evento) {
        evento.preventDefault();
        const { id, datos } = Vista.leerFormulario();

        const errores = ProgramacionModel.validar(datos);
        if (Object.keys(errores).length > 0) {
            Vista.mostrarErrores(errores);
            return;
        }

        Vista.guardando(true);
        const res = id ? await ProgramacionModel.reprogramar(id, datos) : await ProgramacionModel.programar(datos);
        Vista.guardando(false);

        if (!res.ok) {
            // Errores del servidor: cruces de fechas, licencia, estado del vehículo, etc.
            if (res.errores) {
                Vista.mostrarErrores(res.errores);
            } else {
                Vista.mostrarErrores({});
                Vista.mostrarAviso(res.mensaje, 'error');
            }
            return;
        }

        Vista.cerrarFormulario();
        Vista.mostrarAviso(res.mensaje, 'exito');
        await cargarCatalogos(); // por si cambió algún estado
        await cargarLista();
    }

    document.getElementById('btn-nuevo').addEventListener('click', () => Vista.abrirFormulario(null));
    document.getElementById('btn-cancelar').addEventListener('click', () => Vista.cerrarFormulario());
    document.getElementById('form-programacion').addEventListener('submit', guardar);

    document.getElementById('form-filtros').addEventListener('submit', (e) => {
        e.preventDefault();
        Vista.ocultarAviso();
        cargarLista();
    });
    document.getElementById('btn-limpiar').addEventListener('click', () => {
        Vista.limpiarFiltros();
        cargarLista();
    });

    await cargarCatalogos();
    await cargarLista();
}
