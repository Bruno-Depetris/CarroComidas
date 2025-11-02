const BaseRepository = require('./BaseRepository');
const Producto = require('../models/Productos');

/**
 * Repositorio para productos
 */
class ProductosRepository extends BaseRepository {
    constructor() {
        super('productos');
    }

    /**
     * Método legacy: inserta un nuevo producto
     * @param {Producto} producto - Producto a insertar
     * @returns {Producto} Producto insertado con ID
     */
    insertar(producto) {
        try {
            const data = producto.toDatabase();
            delete data.id; // No incluir ID en INSERT
            
            const fields = Object.keys(data);
            const placeholders = fields.map(() => '?').join(', ');
            const values = Object.values(data);
            
            const sql = `INSERT INTO ${this.tableName} (${fields.join(', ')}) VALUES (${placeholders})`;
            const result = this.executeQuery(sql, values, 'run');
            
            return this.buscarPorId(result.lastInsertRowid);
        } catch (error) {
            console.error('Error en insertar producto:', error);
            throw error;
        }
    }

    /**
     * Método legacy: busca todos los productos
     * @returns {Array<Producto>} Lista de productos
     */
    buscarTodos() {
        try {
            const sql = `SELECT * FROM ${this.tableName}`;
            const rows = this.executeQuery(sql, [], 'all');
            return rows.map(row => Producto.fromDatabase(row));
        } catch (error) {
            console.error('Error en buscarTodos:', error);
            throw error;
        }
    }

    /**
     * Método legacy: busca un producto por ID
     * @param {number} id - ID del producto
     * @returns {Producto|null} Producto encontrado o null
     */
    buscarPorId(id) {
        try {
            const sql = `SELECT * FROM ${this.tableName} WHERE id = ?`;
            const row = this.executeQuery(sql, [id], 'get');
            return Producto.fromDatabase(row);
        } catch (error) {
            console.error('Error en buscarPorId:', error);
            throw error;
        }
    }

    /**
     * Método legacy: busca productos por nombre
     * @param {string} nombre - Nombre a buscar
     * @returns {Array<Producto>} Lista de productos encontrados
     */
    buscarPorNombre(nombre) {
        try {
            const sql = `SELECT * FROM ${this.tableName} WHERE nombre LIKE ?`;
            const rows = this.executeQuery(sql, [`%${nombre}%`], 'all');
            return rows.map(row => Producto.fromDatabase(row));
        } catch (error) {
            console.error('Error en buscarPorNombre:', error);
            throw error;
        }
    }

    /**
     * Método legacy: actualiza un producto
     * @param {Producto} producto - Producto con datos actualizados
     * @returns {Producto} Producto actualizado
     */
    update(producto) {
        try {
            const data = producto.toDatabase();
            const id = data.id;
            delete data.id; // No incluir ID en UPDATE
            
            const fields = Object.keys(data);
            const setClause = fields.map(field => `${field} = ?`).join(', ');
            const values = [...Object.values(data), id];
            
            const sql = `UPDATE ${this.tableName} SET ${setClause} WHERE id = ?`;
            this.executeQuery(sql, values, 'run');
            
            return this.buscarPorId(id);
        } catch (error) {
            console.error('Error en update producto:', error);
            throw error;
        }
    }

    /**
     * Método legacy: elimina un producto
     * @param {number} id - ID del producto
     * @returns {boolean} True si se eliminó correctamente
     */
    delete(id) {
        try {
            const sql = `DELETE FROM ${this.tableName} WHERE id = ?`;
            const result = this.executeQuery(sql, [id], 'run');
            return result.changes > 0;
        } catch (error) {
            console.error('Error en delete producto:', error);
            throw error;
        }
    }

    // ============== MÉTODOS NUEVOS DE LA REFACTORIZACIÓN ==============

    /**
     * Inserta un nuevo producto (versión moderna)
     * @param {Producto} producto - Producto a insertar
     * @returns {Producto} Producto insertado con ID
     */
    async insert(producto) {
        const data = producto.toDatabase();
        delete data.id; // No incluir ID en INSERT
        
        const fields = Object.keys(data);
        const placeholders = fields.map(() => '?').join(', ');
        const values = Object.values(data);
        
        const sql = `INSERT INTO ${this.tableName} (${fields.join(', ')}) VALUES (${placeholders})`;
        const result = this.executeQuery(sql, values, 'run');
        
        return this.findById(result.lastInsertRowid);
    }

    /**
     * Busca todos los productos (versión moderna)
     * @returns {Array<Producto>} Lista de productos
     */
    async findAll() {
        const rows = await super.findAll();
        return rows.map(row => Producto.fromDatabase(row));
    }

    /**
     * Busca un producto por ID (versión moderna)
     * @param {number} id - ID del producto
     * @returns {Producto|null} Producto encontrado o null
     */
    async findById(id) {
        const row = await super.findById(id);
        return Producto.fromDatabase(row);
    }

    /**
     * Busca productos por nombre (versión moderna)
     * @param {string} nombre - Nombre a buscar
     * @returns {Array<Producto>} Lista de productos encontrados
     */
    async findByName(nombre) {
        const sql = `SELECT * FROM ${this.tableName} WHERE nombre LIKE ?`;
        const rows = this.executeQuery(sql, [`%${nombre}%`], 'all');
        return rows.map(row => Producto.fromDatabase(row));
    }

    /**
     * Busca productos por categoría
     * @param {string} categoria - Categoría a buscar
     * @returns {Array<Producto>} Lista de productos de la categoría
     */
    async findByCategory(categoria) {
        return this.findByField('categoria', categoria);
    }

    /**
     * Busca productos disponibles
     * @returns {Array<Producto>} Lista de productos disponibles
     */
    async findAvailable() {
        const sql = `SELECT * FROM ${this.tableName} WHERE disponible = 1`;
        const rows = this.executeQuery(sql, [], 'all');
        return rows.map(row => Producto.fromDatabase(row));
    }

    /**
     * Marca un producto como no disponible (eliminación lógica)
     * @param {number} id - ID del producto
     * @returns {boolean} True si se actualizó correctamente
     */
    async markAsUnavailable(id) {
        const sql = `UPDATE ${this.tableName} SET disponible = 0 WHERE id = ?`;
        const result = this.executeQuery(sql, [id], 'run');
        return result.changes > 0;
    }

    /**
     * Busca productos por rango de precios
     * @param {number} minPrice - Precio mínimo
     * @param {number} maxPrice - Precio máximo
     * @returns {Array<Producto>} Productos en el rango de precio
     */
    async findByPriceRange(minPrice, maxPrice) {
        const sql = `SELECT * FROM ${this.tableName} WHERE precio BETWEEN ? AND ?`;
        const rows = this.executeQuery(sql, [minPrice, maxPrice], 'all');
        return rows.map(row => Producto.fromDatabase(row));
    }
}

module.exports = ProductosRepository;