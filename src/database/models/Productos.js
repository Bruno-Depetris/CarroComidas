const APP_CONSTANTS = require('../../core/constants/AppConstants');

/**
 * Modelo de Producto
 */
class Producto {
    constructor({ id = null, nombre = '', descripcion = '', precio = 0, categoria = '', disponible = true, imagen = '' }) {
        this.id = id;
        this.nombre = nombre.trim();
        this.descripcion = descripcion.trim();
        this.precio = parseFloat(precio) || 0;
        this.categoria = categoria.trim();
        this.disponible = Boolean(disponible);
        this.imagen = imagen.trim();
    }

    /**
     * Convierte el modelo a objeto plano para la base de datos
     * @returns {Object} Objeto plano
     */
    toDatabase() {
        return {
            id: this.id,
            nombre: this.nombre,
            descripcion: this.descripcion,
            precio: this.precio,
            categoria: this.categoria,
            disponible: this.disponible ? 1 : 0,
            imagen: this.imagen
        };
    }

    /**
     * Crea una instancia desde datos de base de datos
     * @param {Object} dbRow - Fila de la base de datos
     * @returns {Producto} Instancia del producto
     */
    static fromDatabase(dbRow) {
        if (!dbRow) return null;
        
        return new Producto({
            id: dbRow.id,
            nombre: dbRow.nombre,
            descripcion: dbRow.descripcion,
            precio: dbRow.precio,
            categoria: dbRow.categoria,
            disponible: dbRow.disponible === 1,
            imagen: dbRow.imagen
        });
    }

    /**
     * Valida que el producto tenga datos válidos
     * @returns {Object} Resultado de validación
     */
    validate() {
        const errors = [];

        if (!this.nombre || this.nombre.trim() === '') {
            errors.push('El nombre es obligatorio');
        }

        if (!this.categoria || this.categoria.trim() === '') {
            errors.push('La categoría es obligatoria');
        }

        if (this.precio <= 0) {
            errors.push('El precio debe ser mayor a 0');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Obtiene una representación string del producto
     * @returns {string} Representación del producto
     */
    toString() {
        return `Producto(id=${this.id}, nombre='${this.nombre}', precio=${this.precio})`;
    }
}

module.exports = Producto;