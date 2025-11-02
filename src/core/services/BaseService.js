const ErrorHandler = require('../utils/ErrorHandler');
const Validator = require('../utils/Validator');

/**
 * Servicio base que proporciona funcionalidad común para todos los servicios
 */
class BaseService {
    constructor(repository) {
        this.repository = repository;
    }

    /**
     * Wrapper para manejo de errores en operaciones del servicio
     * @param {Function} operation - Operación a ejecutar
     * @param {Object} context - Contexto adicional para logging
     * @returns {Object} Resultado de la operación
     */
    async executeOperation(operation, context = {}) {
        try {
            return await operation();
        } catch (error) {
            console.error(`[SERVICE ERROR] ${this.constructor.name}:`, error, context);
            
            // Si el error ya es una respuesta formateada, la retornamos
            if (error.success === false) {
                return error;
            }
            
            // Si es un error de base de datos, lo manejamos específicamente
            if (error.code && error.code.startsWith('SQLITE_')) {
                return ErrorHandler.handleDatabaseError(error);
            }
            
            // Error genérico
            return ErrorHandler.createErrorResponse(
                'Error interno del servidor', 
                error, 
                context
            );
        }
    }

    /**
     * Valida los datos de entrada usando el validador apropiado
     * @param {Object} data - Datos a validar
     * @param {string} validationType - Tipo de validación
     * @returns {Object} Resultado de validación
     */
    validateInput(data, validationType) {
        switch (validationType) {
            case 'product':
                return Validator.validateProduct(data);
            case 'sale':
                return Validator.validateSale(data);
            case 'movement':
                return Validator.validateMovement(data);
            default:
                return { isValid: true, errors: [], data: data };
        }
    }

    /**
     * Ejecuta validaciones antes de procesar
     * @param {Object} data - Datos a validar
     * @param {string} validationType - Tipo de validación
     * @returns {Object} Resultado de validación o error
     */
    async validateAndPrepare(data, validationType) {
        const validation = this.validateInput(data, validationType);
        
        if (!validation.isValid) {
            return ErrorHandler.createErrorResponse(
                'Datos inválidos',
                null,
                { errors: validation.errors }
            );
        }
        
        return {
            success: true,
            data: validation.data || data
        };
    }

    /**
     * Crea una respuesta de éxito con los datos y mensaje apropiados
     * @param {any} data - Datos de respuesta
     * @param {string} message - Mensaje de éxito
     * @returns {Object} Respuesta de éxito
     */
    createSuccessResponse(data, message) {
        return ErrorHandler.createSuccessResponse(data, message);
    }

    /**
     * Crea una respuesta de error
     * @param {string} message - Mensaje de error
     * @param {Error} error - Error original
     * @param {Object} details - Detalles adicionales
     * @returns {Object} Respuesta de error
     */
    createErrorResponse(message, error = null, details = {}) {
        return ErrorHandler.createErrorResponse(message, error, details);
    }
}

module.exports = BaseService;