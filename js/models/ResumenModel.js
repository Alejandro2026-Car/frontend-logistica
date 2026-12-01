// MODELO: cifras del resumen operativo del panel (se calculan con las APIs existentes)
import { ConductorModel } from './ConductorModel.js';
import { VehiculoModel } from './VehiculoModel.js';
import { ViajeModel } from './ViajeModel.js';

export const ResumenModel = {
    /** Si un servicio no responde, sus cifras quedan en null (la vista muestra "—"). */
    async obtener() {
        const [conductores, vehiculos, viajes] = await Promise.all([
            ConductorModel.listar(),
            VehiculoModel.listar(),
            ViajeModel.listar()
        ]);

        const contar = (res, condicion) => (res.ok ? res.data.filter(condicion).length : null);

        return {
            conductoresDisponibles: contar(conductores, (c) => c.estado === 'disponible'),
            conductoresTotal: conductores.ok ? conductores.data.length : null,
            vehiculosDisponibles: contar(vehiculos, (v) => v.estado === 'disponible'),
            vehiculosTotal: vehiculos.ok ? vehiculos.data.length : null,
            viajesProgramados: contar(viajes, (v) => v.estado === 'programado'),
            viajesEnCurso: contar(viajes, (v) => v.estado === 'en_transito' || v.estado === 'retrasado'),
            viajesRetrasados: contar(viajes, (v) => v.estado === 'retrasado')
        };
    }
};
