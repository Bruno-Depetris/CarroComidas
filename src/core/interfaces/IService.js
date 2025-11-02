/**
 * Interface para servicios de negocio
 * Define las operaciones que deben implementar los servicios
 */
class IService {
    constructor() {
        if (this.constructor === IService) {
            throw new Error('IService es una interfaz abstracta y no puede ser instanciada');
        }
    }

    /**
     * Ejecuta validaciones de negocio
     * @param {Object} data - Datos a validar
     * @returns {Object} Resultado de validación
     */
    async validate(data) {
        throw new Error('El método validate debe ser implementado');
    }

    /**
     * Procesa las reglas de negocio antes de una operación
     * @param {Object} data - Datos a procesar
     * @returns {Object} Datos procesados
     */
    async beforeProcess(data) {
        throw new Error('El método beforeProcess debe ser implementado');
    }

    /**
     * Procesa las reglas de negocio después de una operación
     * @param {Object} result - Resultado de la operación
     * @returns {Object} Resultado procesado
     */
    async afterProcess(result) {
        throw new Error('El método afterProcess debe ser implementado');
    }
}

module.exports = IService;