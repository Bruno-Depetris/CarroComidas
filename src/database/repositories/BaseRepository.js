const IRepository = require('../../core/interfaces/IRepository');
const { getInstance } = require('../connection/DatabaseConnection');
const ErrorHandler = require('../../core/utils/ErrorHandler');

/**
 * Repositorio base que implementa funcionalidad común para todos los repositorios
 */
class BaseRepository extends IRepository {
    constructor(tableName) {
        super();
        this.tableName = tableName;
    }

    /**
     * Obtiene la instancia de base de datos
     * @returns {Object} Instancia de base de datos
     */
    
    getDb() {
        try {
            return getInstance().getDatabase();
        } catch (error) {
            throw ErrorHandler.handleDatabaseError(error);
        }
    }

    /**
     * Ejecuta una consulta preparada de forma segura
     * @param {string} sql - Consulta SQL
     * @param {Array} params - Parámetros de la consulta
     * @param {string} operation - Tipo de operación (para logging)
     * @returns {any} Resultado de la consulta
     */
    executeQuery(sql, params = [], operation = 'query') {
        try {
            const db = this.getDb();
            const stmt = db.prepare(sql);
            
            if (operation === 'get') {
                return stmt.get(...params);
            } else if (operation === 'all') {
                return stmt.all(...params);
            } else if (operation === 'run') {
                return stmt.run(...params);
            } else {
                return stmt.all(...params);
            }
        } catch (error) {
            console.error(`[DB ERROR] ${operation} on ${this.tableName}:`, error);
            throw error;
        }
    }

    /**
     * Verifica si existe un registro por ID
     * @param {number} id - ID del registro
     * @returns {boolean} True si existe
     */
    async exists(id) {
        const sql = `SELECT 1 FROM ${this.tableName} WHERE id = ? LIMIT 1`;
        const result = this.executeQuery(sql, [id], 'get');
        return !!result;
    }

    /**
     * Cuenta el total de registros en la tabla
     * @param {string} whereClause - Cláusula WHERE opcional
     * @param {Array} params - Parámetros para la cláusula WHERE
     * @returns {number} Número total de registros
     */
    async count(whereClause = '', params = []) {
        const sql = `SELECT COUNT(*) as total FROM ${this.tableName} ${whereClause}`;
        const result = this.executeQuery(sql, params, 'get');
        return result ? result.total : 0;
    }

    /**
     * Implementación por defecto del método findAll
     * Puede ser sobrescrita por repositorios específicos
     */
    async findAll() {
        const sql = `SELECT * FROM ${this.tableName}`;
        return this.executeQuery(sql, [], 'all');
    }

    /**
     * Implementación por defecto del método findById
     * Puede ser sobrescrita por repositorios específicos
     */
    async findById(id) {
        const sql = `SELECT * FROM ${this.tableName} WHERE id = ?`;
        return this.executeQuery(sql, [id], 'get');
    }

    /**
     * Implementación por defecto del método delete
     * Puede ser sobrescrita por repositorios específicos
     */
    async delete(id) {
        const sql = `DELETE FROM ${this.tableName} WHERE id = ?`;
        const result = this.executeQuery(sql, [id], 'run');
        return result.changes > 0;
    }

    /**
     * Busca registros con paginación
     * @param {number} limit - Límite de registros
     * @param {number} offset - Offset para la paginación
     * @param {string} whereClause - Cláusula WHERE opcional
     * @param {Array} params - Parámetros para la cláusula WHERE
     * @returns {Array} Lista de registros
     */
    async findWithPagination(limit = 50, offset = 0, whereClause = '', params = []) {
        const sql = `SELECT * FROM ${this.tableName} ${whereClause} LIMIT ? OFFSET ?`;
        return this.executeQuery(sql, [...params, limit, offset], 'all');
    }

    /**
     * Busca registros por un campo específico
     * @param {string} field - Campo por el que buscar
     * @param {any} value - Valor a buscar
     * @returns {Array} Lista de registros encontrados
     */
    async findByField(field, value) {
        const sql = `SELECT * FROM ${this.tableName} WHERE ${field} = ?`;
        return this.executeQuery(sql, [value], 'all');
    }

    /**
     * Busca registros por múltiples campos
     * @param {Object} criteria - Criterios de búsqueda (campo: valor)
     * @returns {Array} Lista de registros encontrados
     */
    async findByCriteria(criteria) {
        const fields = Object.keys(criteria);
        const values = Object.values(criteria);
        const whereClause = fields.map(field => `${field} = ?`).join(' AND ');
        
        const sql = `SELECT * FROM ${this.tableName} WHERE ${whereClause}`;
        return this.executeQuery(sql, values, 'all');
    }
}

module.exports = BaseRepository;