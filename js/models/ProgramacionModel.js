// MODELO: programación de viajes (datos, validación en cliente y llamadas a ms-rutas)
import { llamarApi } from '../services/ApiService.js';

export const ESTADOS_VIAJE = [
    { valor: 'programado',  texto: 'Programado' },
    { valor: 'en_transito', texto: 'En tránsito' },
    { valor: 'retrasado',   texto: 'Retrasado' },
    { valor: 'finalizado',  texto: 'Finalizado' },
    { valor: 'cancelado',   texto: 'Cancelado' }
];

export const ProgramacionModel = {
    async listar(filtros = {}) {
        const params = new URLSearchParams();
        Object.entries(filtros).forEach(([clave, valor]) => {
            if (valor) params.append(clave, valor);
        });
        const consulta = params.toString();
        return llamarApi('rutas', '/programaciones' + (consulta ? '?' + consulta : ''));
    },

    obtener(id) {
        return llamarApi('rutas', '/programaciones/' + id);
    },

    programar(datos) {
        return llamarApi('rutas', '/programaciones', { metodo: 'POST', cuerpo: datos });
    },

    reprogramar(id, datos) {
        return llamarApi('rutas', '/programaciones/' + id, { metodo: 'PUT', cuerpo: datos });
    },

    /** Validación rápida antes de enviar. El servidor vuelve a validar todo (incluye disponibilidad). */
    validar(d) {
        const errores = {};
        const obligatorios = {
            conductor_id: 'Seleccione un conductor',
            vehiculo_id: 'Seleccione un vehículo',
            ruta_id: 'Seleccione una ruta',
            fecha_salida: 'La fecha de salida es obligatoria',
            hora_salida: 'La hora de salida es obligatoria',
            fecha_estimada_llegada: 'La fecha estimada de llegada es obligatoria'
        };

        Object.entries(obligatorios).forEach(([campo, mensaje]) => {
            if (!d[campo] || String(d[campo]).trim() === '') errores[campo] = mensaje;
        });

        const hoy = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD en hora local

        if (!errores.fecha_salida && d.fecha_salida < hoy) {
            errores.fecha_salida = 'La fecha de salida no puede ser anterior a hoy';
        }
        if (!errores.fecha_salida && !errores.fecha_estimada_llegada
            && d.fecha_estimada_llegada < d.fecha_salida) {
            errores.fecha_estimada_llegada = 'La llegada no puede ser anterior a la salida';
        }

        return errores;
    }
};
