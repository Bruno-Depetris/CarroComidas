/**
 * Utilidades comunes para el frontend
 */
class FrontendUtils {
    /**
     * Escapa HTML para prevenir XSS
     * @param {string} str - String a escapar
     * @returns {string} String escapado
     */
    static escapeHTML(str) {
        if (!str) return '';
        return str.toString()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Formatea un número como moneda
     * @param {number} amount - Cantidad a formatear
     * @param {string} currency - Símbolo de moneda
     * @returns {string} Cantidad formateada
     */
    static formatCurrency(amount, currency = '$') {
        if (isNaN(amount)) return `${currency}0.00`;
        return `${currency}${parseFloat(amount).toFixed(2)}`;
    }

    /**
     * Formatea una fecha para mostrar
     * @param {string|Date} date - Fecha a formatear
     * @param {boolean} includeTime - Si incluir la hora
     * @returns {string} Fecha formateada
     */
    static formatDate(date, includeTime = false) {
        if (!date) return '';
        
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        if (isNaN(dateObj.getTime())) return '';

        const options = {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        };

        if (includeTime) {
            options.hour = '2-digit';
            options.minute = '2-digit';
        }

        return dateObj.toLocaleString('es-AR', options);
    }

    /**
     * Muestra una notificación toast
     * @param {string} message - Mensaje a mostrar
     * @param {string} type - Tipo de notificación (success, error, info, warning)
     * @param {number} duration - Duración en ms
     */
    static showToast(message, type = 'info', duration = 3000) {
        if (window.notyf) {
            switch (type) {
                case 'success':
                    window.notyf.success(message);
                    break;
                case 'error':
                    window.notyf.error(message);
                    break;
                default:
                    window.notyf.open({
                        type: type,
                        message: message,
                        duration: duration
                    });
            }
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    /**
     * Muestra un modal de confirmación
     * @param {string} title - Título del modal
     * @param {string} text - Texto del modal
     * @param {string} confirmText - Texto del botón de confirmación
     * @param {string} cancelText - Texto del botón de cancelación
     * @returns {Promise<boolean>} True si el usuario confirma
     */
    static async showConfirmDialog(title, text, confirmText = 'Confirmar', cancelText = 'Cancelar') {
        if (window.Swal) {
            const result = await window.Swal.fire({
                title: title,
                text: text,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: confirmText,
                cancelButtonText: cancelText,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33'
            });
            return result.isConfirmed;
        } else {
            return confirm(`${title}\n${text}`);
        }
    }

    /**
     * Valida un email
     * @param {string} email - Email a validar
     * @returns {boolean} True si es válido
     */
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Valida un número
     * @param {any} value - Valor a validar
     * @returns {boolean} True si es un número válido
     */
    static isValidNumber(value) {
        return !isNaN(parseFloat(value)) && isFinite(value);
    }

    /**
     * Debounce para funciones
     * @param {Function} func - Función a debounce
     * @param {number} wait - Tiempo de espera en ms
     * @returns {Function} Función con debounce
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Genera un ID único simple
     * @returns {string} ID único
     */
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Copia texto al portapapeles
     * @param {string} text - Texto a copiar
     * @returns {Promise<boolean>} True si se copió exitosamente
     */
    static async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Error al copiar al portapapeles:', err);
            return false;
        }
    }

    /**
     * Maneja errores de forma consistente
     * @param {Error|Object} error - Error a manejar
     * @param {string} defaultMessage - Mensaje por defecto
     */
    static handleError(error, defaultMessage = 'Ha ocurrido un error') {
        console.error('Error:', error);
        
        let message = defaultMessage;
        if (error && error.error) {
            message = error.error;
        } else if (error && error.message) {
            message = error.message;
        }
        
        this.showToast(message, 'error');
    }

    /**
     * Obtiene parámetros de la URL
     * @param {string} param - Nombre del parámetro
     * @returns {string|null} Valor del parámetro
     */
    static getURLParameter(param) {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get(param);
    }

    /**
     * Valida los datos de un formulario
     * @param {Object} data - Datos del formulario
     * @param {Object} rules - Reglas de validación
     * @returns {Object} Resultado de validación
     */
    static validateForm(data, rules) {
        const errors = {};
        let isValid = true;

        for (const field in rules) {
            const value = data[field];
            const fieldRules = rules[field];

            if (fieldRules.required && (!value || value.toString().trim() === '')) {
                errors[field] = `${fieldRules.label || field} es obligatorio`;
                isValid = false;
                continue;
            }

            if (value && fieldRules.type === 'email' && !this.isValidEmail(value)) {
                errors[field] = `${fieldRules.label || field} debe ser un email válido`;
                isValid = false;
            }

            if (value && fieldRules.type === 'number' && !this.isValidNumber(value)) {
                errors[field] = `${fieldRules.label || field} debe ser un número válido`;
                isValid = false;
            }

            if (value && fieldRules.min && parseFloat(value) < fieldRules.min) {
                errors[field] = `${fieldRules.label || field} debe ser mayor o igual a ${fieldRules.min}`;
                isValid = false;
            }

            if (value && fieldRules.max && parseFloat(value) > fieldRules.max) {
                errors[field] = `${fieldRules.label || field} debe ser menor o igual a ${fieldRules.max}`;
                isValid = false;
            }
        }

        return { isValid, errors };
    }

    /**
     * Crea un elemento de estado vacío
     * @param {string} icon - Icono SVG
     * @param {string} title - Título
     * @param {string} description - Descripción
     * @returns {string} HTML del estado vacío
     */
    static createEmptyState(icon, title, description) {
        return `
            <div class="empty-state">
                ${icon}
                <h3>${this.escapeHTML(title)}</h3>
                <p>${this.escapeHTML(description)}</p>
            </div>
        `;
    }

    /**
     * Iconos SVG comunes
     */
    static get icons() {
        return {
            warning: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
            info: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
            clock: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>',
            chart: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>',
            package: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>',
            sadFace: '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><path d="M16 16s-1.5-2-4-2-4 2-4 2"></path><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>'
        };
    }
}

// Hacer disponible globalmente
window.FrontendUtils = FrontendUtils;