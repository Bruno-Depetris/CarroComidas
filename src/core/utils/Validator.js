const APP_CONSTANTS = require('../constants/AppConstants');

/**
 * Utilidades para validación de datos
 */
class Validator {
    /**
     * Valida que un valor no esté vacío
     * @param {any} value - Valor a validar
     * @param {string} fieldName - Nombre del campo
     * @returns {Object} Resultado de validación
     */
    static required(value, fieldName) {
        const isEmpty = value === null || value === undefined || 
                       (typeof value === 'string' && value.trim() === '') ||
                       (Array.isArray(value) && value.length === 0);
        
        return {
            isValid: !isEmpty,
            message: isEmpty ? `${fieldName} es obligatorio` : null
        };
    }

    /**
     * Valida que un precio sea válido
     * @param {number} precio - Precio a validar
     * @returns {Object} Resultado de validación
     */
    static validPrice(precio) {
        const numPrice = parseFloat(precio);
        const isValid = !isNaN(numPrice) && numPrice > 0;
        
        return {
            isValid,
            message: isValid ? null : APP_CONSTANTS.MESSAGES.ERROR.PRECIO_INVALIDO,
            value: isValid ? numPrice : null
        };
    }

    /**
     * Valida que una cantidad sea válida
     * @param {number} cantidad - Cantidad a validar
     * @returns {Object} Resultado de validación
     */
    static validQuantity(cantidad) {
        const numQuantity = parseInt(cantidad);
        const isValid = !isNaN(numQuantity) && numQuantity > 0;
        
        return {
            isValid,
            message: isValid ? null : APP_CONSTANTS.MESSAGES.ERROR.CANTIDAD_INVALIDA,
            value: isValid ? numQuantity : null
        };
    }

    /**
     * Valida un método de pago
     * @param {string} metodoPago - Método de pago a validar
     * @returns {Object} Resultado de validación
     */
    static validPaymentMethod(metodoPago) {
        const validMethods = Object.values(APP_CONSTANTS.METODOS_PAGO);
        const isValid = validMethods.includes(metodoPago);
        
        return {
            isValid,
            message: isValid ? null : `Método de pago inválido. Valores permitidos: ${validMethods.join(', ')}`
        };
    }

    /**
     * Valida el estado de una caja
     * @param {string} estado - Estado a validar
     * @returns {Object} Resultado de validación
     */
    static validCajaState(estado) {
        const validStates = Object.values(APP_CONSTANTS.CAJA_ESTADOS);
        const isValid = validStates.includes(estado);
        
        return {
            isValid,
            message: isValid ? null : `Estado de caja inválido. Valores permitidos: ${validStates.join(', ')}`
        };
    }

    /**
     * Valida un tipo de movimiento
     * @param {string} tipo - Tipo de movimiento a validar
     * @returns {Object} Resultado de validación
     */
    static validMovementType(tipo) {
        const validTypes = Object.values(APP_CONSTANTS.TIPOS_MOVIMIENTO);
        const isValid = validTypes.includes(tipo);
        
        return {
            isValid,
            message: isValid ? null : `Tipo de movimiento inválido. Valores permitidos: ${validTypes.join(', ')}`
        };
    }

    /**
     * Valida un producto completo
     * @param {Object} producto - Datos del producto
     * @returns {Object} Resultado de validación
     */
    static validateProduct(producto) {
        const errors = [];

        // Validar nombre
        const nombreValidation = this.required(producto.nombre, 'Nombre');
        if (!nombreValidation.isValid) {
            errors.push(nombreValidation.message);
        }

        // Validar precio
        const precioValidation = this.validPrice(producto.precio);
        if (!precioValidation.isValid) {
            errors.push(precioValidation.message);
        }

        // Validar categoría
        const categoriaValidation = this.required(producto.categoria, 'Categoría');
        if (!categoriaValidation.isValid) {
            errors.push(categoriaValidation.message);
        }

        return {
            isValid: errors.length === 0,
            errors: errors,
            data: errors.length === 0 ? {
                ...producto,
                precio: precioValidation.value
            } : null
        };
    }

    /**
     * Valida datos de una venta
     * @param {Object} venta - Datos de la venta
     * @returns {Object} Resultado de validación
     */
    static validateSale(venta) {
        const errors = [];

        // Validar método de pago
        const metodoValidation = this.validPaymentMethod(venta.metodoPago);
        if (!metodoValidation.isValid) {
            errors.push(metodoValidation.message);
        }

        // Validar que tenga productos
        if (!venta.productos || !Array.isArray(venta.productos) || venta.productos.length === 0) {
            errors.push('La venta debe tener al menos un producto');
        }

        // Validar cada producto
        if (venta.productos && Array.isArray(venta.productos)) {
            venta.productos.forEach((producto, index) => {
                const cantidadValidation = this.validQuantity(producto.cantidad);
                if (!cantidadValidation.isValid) {
                    errors.push(`Producto ${index + 1}: ${cantidadValidation.message}`);
                }

                const precioValidation = this.validPrice(producto.precioUnitario);
                if (!precioValidation.isValid) {
                    errors.push(`Producto ${index + 1}: ${precioValidation.message}`);
                }
            });
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Valida un movimiento de caja
     * @param {Object} movimiento - Datos del movimiento
     * @returns {Object} Resultado de validación
     */
    static validateMovement(movimiento) {
        const errors = [];

        // Validar tipo
        const tipoValidation = this.validMovementType(movimiento.tipo);
        if (!tipoValidation.isValid) {
            errors.push(tipoValidation.message);
        }

        // Validar monto
        const montoValidation = this.validPrice(movimiento.monto);
        if (!montoValidation.isValid) {
            errors.push('El monto debe ser mayor a 0');
        }

        // Validar motivo
        const motivoValidation = this.required(movimiento.motivo, 'Motivo');
        if (!motivoValidation.isValid) {
            errors.push(motivoValidation.message);
        }

        return {
            isValid: errors.length === 0,
            errors: errors,
            data: errors.length === 0 ? {
                ...movimiento,
                monto: montoValidation.value
            } : null
        };
    }
}

module.exports = Validator;