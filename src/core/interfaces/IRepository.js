/**
 * Interface base para repositorios
 * Define las operaciones CRUD básicas que deben implementar todos los repositorios
 */
class IRepository {
    constructor() {
        if (this.constructor === IRepository) {
            throw new Error('IRepository es una interfaz abstracta y no puede ser instanciada');
        }
    }

    /**
     * Inserta un nuevo registro
     * @param {Object} entity - Entidad a insertar
     * @returns {Object} Entidad insertada con ID asignado
     */
    async insert(entity) {
        throw new Error('El método insert debe ser implementado');
    }

    /**
     * Busca todos los registros
     * @returns {Array} Lista de entidades
     */
    async findAll() {
        throw new Error('El método findAll debe ser implementado');
    }

    /**
     * Busca un registro por ID
     * @param {number} id - ID del registro
     * @returns {Object|null} Entidad encontrada o null
     */
    async findById(id) {
        throw new Error('El método findById debe ser implementado');
    }

    /**
     * Actualiza un registro
     * @param {Object} entity - Entidad con datos actualizados
     * @returns {Object} Entidad actualizada
     */
    async update(entity) {
        throw new Error('El método update debe ser implementado');
    }

    /**
     * Elimina un registro por ID
     * @param {number} id - ID del registro a eliminar
     * @returns {boolean} True si se eliminó correctamente
     */
    async delete(id) {
        throw new Error('El método delete debe ser implementado');
    }

    /**
     * Obtiene la instancia de base de datos
     * @returns {Object} Instancia de base de datos
     */
    getDb() {
        throw new Error('El método getDb debe ser implementado');
    }
}

module.exports = IRepository;