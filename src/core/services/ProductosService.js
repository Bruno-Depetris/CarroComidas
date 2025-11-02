const BaseService = require('../../core/services/BaseService');
const ProductosRepository = require('../../database/repositories/ProductosRepository');
const Producto = require('../../database/models/Productos');
const APP_CONSTANTS = require('../../core/constants/AppConstants');

/**
 * Servicio para manejo de productos
 * Contiene la lógica de negocio relacionada con productos
 */
class ProductosService extends BaseService {
    constructor() {
        const repository = new ProductosRepository();
        super(repository);
    }

    /**
     * Crea un nuevo producto
     * @param {Object} datosProducto - Datos del producto
     * @returns {Object} Resultado de la operación
     */
    async crearProducto(datosProducto) {
        return this.executeOperation(async () => {
            // Validar datos de entrada
            const validation = await this.validateAndPrepare(datosProducto, 'product');
            if (!validation.success) {
                return validation;
            }

            // Crear instancia del modelo
            const producto = new Producto(validation.data);

            // Validaciones adicionales de negocio
            const businessValidation = await this.validateBusinessRules(producto);
            if (!businessValidation.success) {
                return businessValidation;
            }

            // Insertar en base de datos
            const productoGuardado = await this.repository.insert(producto);

            return this.createSuccessResponse(
                productoGuardado,
                APP_CONSTANTS.MESSAGES.SUCCESS.PRODUCTO_GUARDADO
            );
        });
    }

    /**
     * Obtiene todos los productos
     * @param {Object} filters - Filtros opcionales
     * @returns {Object} Lista de productos
     */
    async obtenerProductos(filters = {}) {
        return this.executeOperation(async () => {
            let productos;

            if (filters.categoria) {
                productos = await this.repository.findByCategory(filters.categoria);
            } else if (filters.disponibles) {
                productos = await this.repository.findAvailable();
            } else if (filters.nombre) {
                productos = await this.repository.findByName(filters.nombre);
            } else if (filters.precioMin || filters.precioMax) {
                const minPrice = filters.precioMin || 0;
                const maxPrice = filters.precioMax || Number.MAX_VALUE;
                productos = await this.repository.findByPriceRange(minPrice, maxPrice);
            } else {
                productos = await this.repository.findAll();
            }

            return this.createSuccessResponse(productos);
        });
    }

    /**
     * Obtiene un producto por ID
     * @param {number} id - ID del producto
     * @returns {Object} Producto encontrado
     */
    async obtenerProductoPorId(id) {
        return this.executeOperation(async () => {
            if (!id || isNaN(id)) {
                return this.createErrorResponse('ID de producto inválido');
            }

            const producto = await this.repository.findById(id);
            if (!producto) {
                return this.createErrorResponse(
                    APP_CONSTANTS.MESSAGES.ERROR.PRODUCTO_NO_ENCONTRADO
                );
            }

            return this.createSuccessResponse(producto);
        });
    }

    /**
     * Busca productos por nombre
     * @param {string} nombre - Nombre a buscar
     * @returns {Object} Lista de productos encontrados
     */
    async buscarProductosPorNombre(nombre) {
        return this.executeOperation(async () => {
            if (!nombre || nombre.trim() === '') {
                return this.createErrorResponse('El nombre de búsqueda es obligatorio');
            }

            const productos = await this.repository.findByName(nombre);
            return this.createSuccessResponse(productos);
        });
    }

    /**
     * Actualiza un producto
     * @param {number} id - ID del producto
     * @param {Object} datosProducto - Nuevos datos del producto
     * @returns {Object} Producto actualizado
     */
    async actualizarProducto(id, datosProducto) {
        return this.executeOperation(async () => {
            // Validar ID
            if (!id || isNaN(id)) {
                return this.createErrorResponse('ID de producto inválido');
            }

            // Verificar que existe el producto
            const productoExistente = await this.repository.findById(id);
            if (!productoExistente) {
                return this.createErrorResponse(
                    APP_CONSTANTS.MESSAGES.ERROR.PRODUCTO_NO_ENCONTRADO
                );
            }

            // Validar datos de entrada
            const validation = await this.validateAndPrepare(datosProducto, 'product');
            if (!validation.success) {
                return validation;
            }

            // Crear producto actualizado
            const producto = new Producto({
                ...validation.data,
                id: id
            });

            // Validaciones de negocio
            const businessValidation = await this.validateBusinessRules(producto, 'update');
            if (!businessValidation.success) {
                return businessValidation;
            }

            // Actualizar en base de datos
            const productoActualizado = await this.repository.update(producto);

            return this.createSuccessResponse(
                productoActualizado,
                APP_CONSTANTS.MESSAGES.SUCCESS.PRODUCTO_ACTUALIZADO
            );
        });
    }

    /**
     * Elimina un producto (eliminación lógica)
     * @param {number} id - ID del producto
     * @returns {Object} Resultado de la operación
     */
    async eliminarProducto(id) {
        return this.executeOperation(async () => {
            // Validar ID
            if (!id || isNaN(id)) {
                return this.createErrorResponse('ID de producto inválido');
            }

            // Verificar que existe el producto
            const producto = await this.repository.findById(id);
            if (!producto) {
                return this.createErrorResponse(
                    APP_CONSTANTS.MESSAGES.ERROR.PRODUCTO_NO_ENCONTRADO
                );
            }

            // Validaciones de negocio para eliminación
            const canDelete = await this.canDeleteProduct(id);
            if (!canDelete.success) {
                return canDelete;
            }

            // Eliminación lógica (marcar como no disponible)
            const eliminado = await this.repository.markAsUnavailable(id);
            
            if (!eliminado) {
                return this.createErrorResponse('No se pudo eliminar el producto');
            }

            return this.createSuccessResponse(
                null,
                APP_CONSTANTS.MESSAGES.SUCCESS.PRODUCTO_ELIMINADO
            );
        });
    }

    /**
     * Obtiene productos por categoría
     * @param {string} categoria - Categoría a buscar
     * @returns {Object} Lista de productos de la categoría
     */
    async obtenerProductosPorCategoria(categoria) {
        return this.executeOperation(async () => {
            if (!categoria || categoria.trim() === '') {
                return this.createErrorResponse('La categoría es obligatoria');
            }

            const productos = await this.repository.findByCategory(categoria);
            return this.createSuccessResponse(productos);
        });
    }

    /**
     * Valida reglas de negocio específicas para productos
     * @param {Producto} producto - Producto a validar
     * @param {string} operation - Tipo de operación (create, update)
     * @returns {Object} Resultado de validación
     */
    async validateBusinessRules(producto, operation = 'create') {
        // Validar nombre único si es necesario
        if (operation === 'create') {
            const existingProducts = await this.repository.findByName(producto.nombre);
            const duplicated = existingProducts.find(p => 
                p.nombre.toLowerCase() === producto.nombre.toLowerCase()
            );
            
            if (duplicated) {
                return this.createErrorResponse(
                    'Ya existe un producto con ese nombre'
                );
            }
        }

        // Validar categoría
        const validCategories = Object.values(APP_CONSTANTS.CATEGORIAS_PRODUCTOS);
        if (!validCategories.includes(producto.categoria)) {
            return this.createErrorResponse(
                `Categoría inválida. Valores permitidos: ${validCategories.join(', ')}`
            );
        }

        return { success: true };
    }

    /**
     * Verifica si un producto puede ser eliminado
     * @param {number} id - ID del producto
     * @returns {Object} Resultado de la verificación
     */
    async canDeleteProduct(id) {
        // Aquí podrías agregar validaciones como:
        // - Verificar si el producto tiene ventas asociadas
        // - Verificar si está en carrito de compras activos
        // - Etc.
        
        // Por ahora permitimos la eliminación siempre
        return { success: true };
    }
}

module.exports = ProductosService;