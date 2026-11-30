// MODELO: viajes y seguimiento (llamadas a ms-viajes)
import { llamarApi } from '../services/ApiService.js';

export const TIPOS_NOVEDAD = [
    { valor: 'retraso',          texto: 'Retraso' },
    { valor: 'incidente',        texto: 'Incidente' },
    { valor: 'observacion',      texto: 'Observación' },
    { valor: 'cambio_operativo', texto: 'Cambio operativo' }
];

export const ViajeModel = {
    async listar(filtros = {}) {
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([clave, valor]) => {
            if (valor) params.append(clave, valor);
        });
        const consulta = params.toString();
        return llamarApi('viajes', consulta ? '?' + consulta : '');
    },

    seguimiento(id) {
        return llamarApi('viajes', '/' + id + '/seguimiento');
    },

    iniciar(id) {
        return llamarApi('viajes', '/' + id + '/iniciar', { metodo: 'POST', cuerpo: {} });
    },

    finalizar(id, novedad) {
        return llamarApi('viajes', '/' + id + '/finalizar', { metodo: 'POST', cuerpo: { novedad } });
    },

    cancelar(id, novedad) {
        return llamarApi('viajes', '/' + id + '/estado', { metodo: 'PATCH', cuerpo: { estado: 'cancelado', novedad } });
    },

    registrarNovedad(id, tipo, descripcion) {
        return llamarApi('viajes', '/' + id + '/novedades', { metodo: 'POST', cuerpo: { tipo, descripcion } });
    },

    /** Validación rápida de una novedad antes de enviar. */
    validarNovedad(d) {
        const errores = {};
        if (!d.tipo) errores.tipo = 'Seleccione el tipo de novedad';
        if (!d.descripcion || d.descripcion.trim() === '') errores.descripcion = 'Describa la novedad';
        return errores;
    }
};
