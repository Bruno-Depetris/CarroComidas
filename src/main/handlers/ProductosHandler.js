const ProductosRepository = require('../../database/repositories/ProductosRepository');
const Producto = require('../../database/models/Productos');

/**
 * Handler para operaciones de productos
 * Maneja la lógica de negocio para productos con mejor estructura
 */
class ProductosHandler {
    constructor() {
        this.productosRepository = new ProductosRepository();
    }

    /**
     * Inserta un nuevo producto
     * @param {Object} datosProducto - Datos del producto
     * @returns {Object} Resultado de la operación
     */
    async insertarProducto(datosProducto) {
        try {
            // Validaciones básicas
            if (!datosProducto.nombre || datosProducto.nombre.trim() === '') {
                return { 
                    success: false, 
                    error: 'El nombre del producto es obligatorio' 
                };
            }

            if (!datosProducto.precio || parseFloat(datosProducto.precio) <= 0) {
                return { 
                    success: false, 
                    error: 'El precio debe ser mayor a 0' 
                };
            }

            if (!datosProducto.categoria || datosProducto.categoria.trim() === '') {
                return { 
                    success: false, 
                    error: 'La categoría es obligatoria' 
                };
            }

            const nuevoProducto = new Producto({
                nombre: datosProducto.nombre || '',
                descripcion: datosProducto.descripcion || '',
                precio: parseFloat(datosProducto.precio) || 0,
                categoria: datosProducto.categoria || '',
                disponible: datosProducto.disponible !== undefined ? datosProducto.disponible : true,
                imagen: datosProducto.imagen || ''
            });
            
            const resultado = this.productosRepository.insertar(nuevoProducto);
            
            return { 
                success: true, 
                producto: resultado, 
                message: 'Producto guardado correctamente' 
            };
            
        } catch (error) {
            console.error('Error insertando producto:', error);
            return { 
                success: false, 
                error: error.message || 'Error al guardar el producto'
            };
        }
    }

    /**
     * Obtiene todos los productos
     * @returns {Object} Lista de productos
     */
    async obtenerProductos() {
        try {
            const productos = this.productosRepository.buscarTodos();
            return { 
                success: true, 
                productos: productos 
            };
        } catch (error) {
            console.error('Error obteniendo productos:', error);
            return { 
                success: false, 
                error: error.message || 'Error al obtener productos'
            };
        }
    }

    /**
     * Obtiene un producto por ID
     * @param {number} id - ID del producto
     * @returns {Object} Producto encontrado
     */
    async obtenerProductoPorId(id) {
        try {
            if (!id || isNaN(id)) {
                return { 
                    success: false, 
                    error: 'ID de producto inválido' 
                };
            }

            const producto = this.productosRepository.buscarPorId(id);
            
            if (!producto) {
                return { 
                    success: false, 
                    error: 'Producto no encontrado' 
                };
            }

            return { 
                success: true, 
                producto: producto 
            };
        } catch (error) {
            console.error('Error obteniendo producto por ID:', error);
            return { 
                success: false, 
                error: error.message || 'Error al obtener el producto'
            };
        }
    }

    /**
     * Busca productos por nombre
     * @param {string} nombre - Nombre a buscar
     * @returns {Object} Lista de productos encontrados
     */
    async obtenerProductoPorNombre(nombre) {
        try {
            if (!nombre || nombre.trim() === '') {
                return { 
                    success: false, 
                    error: 'Debe proporcionar un nombre para buscar' 
                };
            }

            const productos = this.productosRepository.buscarPorNombre(nombre);
            return { 
                success: true, 
                productos: productos 
            };
        } catch (error) {
            console.error('Error buscando productos por nombre:', error);
            return { 
                success: false, 
                error: error.message || 'Error al buscar productos'
            };
        }
    }

    /**
     * Actualiza un producto
     * @param {number} id - ID del producto
     * @param {Object} datosProducto - Nuevos datos del producto
     * @returns {Object} Producto actualizado
     */
    async actualizarProducto(id, datosProducto) {
        try {
            if (!id || isNaN(id)) {
                return { 
                    success: false, 
                    error: 'ID de producto inválido' 
                };
            }

            // Verificar que existe el producto
            const productoExistente = this.productosRepository.buscarPorId(id);
            if (!productoExistente) {
                return { 
                    success: false, 
                    error: 'Producto no encontrado' 
                };
            }

            // Validaciones básicas
            if (datosProducto.nombre !== undefined && datosProducto.nombre.trim() === '') {
                return { 
                    success: false, 
                    error: 'El nombre del producto no puede estar vacío' 
                };
            }

            if (datosProducto.precio !== undefined && parseFloat(datosProducto.precio) <= 0) {
                return { 
                    success: false, 
                    error: 'El precio debe ser mayor a 0' 
                };
            }

            const productoActualizado = new Producto({ 
                id: id, 
                ...datosProducto 
            });
            
            const resultado = this.productosRepository.update(productoActualizado);
            return { 
                success: true, 
                producto: resultado,
                message: 'Producto actualizado correctamente'
            };
        } catch (error) {
            console.error('Error actualizando producto:', error);
            return { 
                success: false, 
                error: error.message || 'Error al actualizar el producto'
            };
        }
    }

    /**
     * Elimina un producto
     * @param {number} id - ID del producto
     * @returns {Object} Resultado de la operación
     */
    async eliminarProducto(id) {
        try {
            if (!id || isNaN(id)) {
                return { 
                    success: false, 
                    error: 'ID de producto inválido' 
                };
            }

            // Verificar que existe el producto
            const producto = this.productosRepository.buscarPorId(id);
            if (!producto) {
                return { 
                    success: false, 
                    error: 'Producto no encontrado' 
                };
            }

            this.productosRepository.delete(id);
            return { 
                success: true, 
                message: 'Producto eliminado correctamente' 
            };
        } catch (error) {
            console.error('Error eliminando producto:', error);
            return { 
                success: false, 
                error: error.message || 'Error al eliminar el producto'
            };
        }
    }
}

module.exports = ProductosHandler;