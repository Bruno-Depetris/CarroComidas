/**
 * Constantes de la aplicación
 */

const APP_CONSTANTS = {
    // Estados de caja
    CAJA_ESTADOS: {
        ABIERTA: 'abierta',
        CERRADA: 'cerrada'
    },

    // Métodos de pago
    METODOS_PAGO: {
        EFECTIVO: 'efectivo',
        TRANSFERENCIA: 'transferencia',
        DEBITO: 'debito'
    },

    // Tipos de movimientos
    TIPOS_MOVIMIENTO: {
        INGRESO: 'ingreso',
        EGRESO: 'egreso'
    },

    // Categorías de productos (ejemplo, puedes expandir)
    CATEGORIAS_PRODUCTOS: {
        BEBIDAS: 'bebidas',
        COMIDAS: 'comidas',
        POSTRES: 'postres',
        OTROS: 'otros'
    },

    // Estados de disponibilidad
    DISPONIBILIDAD: {
        DISPONIBLE: true,
        NO_DISPONIBLE: false
    },

    // Configuración de UI
    UI: {
        PAGINATION_LIMIT: 50,
        TOAST_DURATION: 3000,
        CHART_COLORS: {
            PRIMARY: '#667eea',
            SUCCESS: '#48bb78',
            INFO: '#4299e1',
            WARNING: '#ed8936',
            DANGER: '#f56565'
        }
    },

    // Mensajes del sistema
    MESSAGES: {
        SUCCESS: {
            PRODUCTO_GUARDADO: 'Producto guardado correctamente',
            PRODUCTO_ACTUALIZADO: 'Producto actualizado correctamente',
            PRODUCTO_ELIMINADO: 'Producto eliminado correctamente',
            VENTA_REGISTRADA: 'Venta registrada correctamente',
            CAJA_ABIERTA: 'Caja abierta correctamente',
            CAJA_CERRADA: 'Caja cerrada correctamente',
            MOVIMIENTO_REGISTRADO: 'Movimiento registrado correctamente',
            IMPRESION_OK: 'Impresión realizada correctamente'
        },
        ERROR: {
            PRODUCTO_NO_ENCONTRADO: 'Producto no encontrado',
            CAJA_YA_ABIERTA: 'Ya hay una caja abierta',
            CAJA_NO_ABIERTA: 'No hay ninguna caja abierta',
            ERROR_IMPRESION: 'Error en la impresión',
            ERROR_BASE_DATOS: 'Error en la base de datos',
            CAMPOS_OBLIGATORIOS: 'Todos los campos son obligatorios',
            PRECIO_INVALIDO: 'El precio debe ser mayor a 0',
            CANTIDAD_INVALIDA: 'La cantidad debe ser mayor a 0'
        }
    },

    // Configuración de base de datos
    DATABASE: {
        PRAGMAS: {
            JOURNAL_MODE: 'WAL',
            FOREIGN_KEYS: 'ON',
            SYNCHRONOUS: 'NORMAL'
        }
    }
};

module.exports = APP_CONSTANTS;