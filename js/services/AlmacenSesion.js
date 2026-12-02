// Guarda y lee el token y el usuario en el navegador (localStorage)
import { CONFIG } from '../config.js';

export function obtenerToken() {
    return localStorage.getItem(CONFIG.CLAVE_TOKEN);
}

export function obtenerUsuario() {
    try {
        return JSON.parse(localStorage.getItem(CONFIG.CLAVE_USUARIO));
    } catch (e) {
        return null;
    }
}

export function guardarSesion(token, usuario) {
    localStorage.setItem(CONFIG.CLAVE_TOKEN, token);
    localStorage.setItem(CONFIG.CLAVE_USUARIO, JSON.stringify(usuario));
}

export function limpiarSesion() {
    localStorage.removeItem(CONFIG.CLAVE_TOKEN);
    localStorage.removeItem(CONFIG.CLAVE_USUARIO);
}

// Mensaje que se muestra en el login cuando la sesión se cerró sola (por ejemplo, se inició en otro lugar)
const CLAVE_AVISO = 'logitrans_aviso';

export function guardarAviso(texto) {
    sessionStorage.setItem(CLAVE_AVISO, texto);
}

/** Devuelve el aviso pendiente (si hay) y lo borra para que se muestre una sola vez. */
export function tomarAviso() {
    const texto = sessionStorage.getItem(CLAVE_AVISO);
    sessionStorage.removeItem(CLAVE_AVISO);
    return texto;
}
