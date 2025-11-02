const APP_CONSTANTS = require('../constants/AppConstants');

/**
 * Utilidades para manejo de errores
 */
class ErrorHandler {
    /**
     * Crea una respuesta de error estandarizada
     * @param {string} message - Mensaje de error
     * @param {Error} error - Error original (opcional)
     * @param {Object} details - Detalles adicionales (opcional)
     * @returns {Object} Respuesta de error estandarizada
     */
    static createErrorResponse(message, error = null, details = {}) {
        const errorResponse = {
            success: false,
            error: message,
            details: details
        };

        if (error) {
            console.error(`[ERROR] ${message}:`, error);
            errorResponse.originalError = error.message;
        } else {
            console.error(`[ERROR] ${message}`);
        }

        return errorResponse;
    }

    /**
     * Crea una respuesta de éxito estandarizada
     * @param {any} data - Datos de respuesta
     * @param {string} message - Mensaje de éxito (opcional)
     * @returns {Object} Respuesta de éxito estandarizada
     */
    static createSuccessResponse(data, message = null) {
        const response = {
            success: true,
            data: data
        };

        if (message) {
            response.message = message;
        }

        return response;
    }

    /**
     * Maneja errores de base de datos
     * @param {Error} error - Error de base de datos
     * @returns {Object} Respuesta de error
     */
    static handleDatabaseError(error) {
        console.error('[DATABASE ERROR]:', error);

        let message = APP_CONSTANTS.MESSAGES.ERROR.ERROR_BASE_DATOS;
        
        // Analizar tipos específicos de errores de SQLite
        if (error.code === 'SQLITE_CONSTRAINT') {
            message = 'Error de restricción en la base de datos';
        } else if (error.code === 'SQLITE_BUSY') {
            message = 'Base de datos ocupada, intente nuevamente';
        } else if (error.code === 'SQLITE_LOCKED') {
            message = 'Base de datos bloqueada';
        }

        return this.createErrorResponse(message, error);
    }

    /**
     * Maneja errores de validación
     * @param {string} field - Campo que falló la validación
     * @param {string} rule - Regla de validación que falló
     * @returns {Object} Respuesta de error
     */
    static handleValidationError(field, rule) {
        const message = `Error de validación en campo '${field}': ${rule}`;
        return this.createErrorResponse(message, null, { field, rule });
    }

    /**
     * Maneja errores de negocio
     * @param {string} message - Mensaje de error de negocio
     * @param {Object} context - Contexto adicional
     * @returns {Object} Respuesta de error
     */
    static handleBusinessError(message, context = {}) {
        return this.createErrorResponse(message, null, { context });
    }
}

module.exports = ErrorHandler;