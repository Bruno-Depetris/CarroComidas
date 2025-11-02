/**
 * Script de prueba básica de funcionalidad
 * Ejecutar desde el contexto de Electron Developer Tools
 */

console.log('=== INICIANDO PRUEBAS DE FUNCIONALIDAD ===');

// Verificar APIs disponibles
const apis = ['productosAPI', 'cajaAPI', 'movimientosAPI', 'ventasAPI', 'resumenAPI', 'impresionAPI'];
console.log('Verificando APIs disponibles:');
apis.forEach(api => {
    console.log(`- ${api}:`, window[api] ? '✅ Disponible' : '❌ No disponible');
});

// Probar carga de productos
async function probarProductos() {
    try {
        console.log('\n=== PROBANDO PRODUCTOS ===');
        const resultado = await window.productosAPI.obtenerProductos();
        console.log('Resultado obtenerProductos:', resultado);
        
        if (resultado.success) {
            console.log(`✅ ${resultado.productos.length} productos cargados correctamente`);
            
            // Mostrar algunos productos de ejemplo
            resultado.productos.slice(0, 3).forEach(p => {
                console.log(`- ${p.nombre}: $${p.precio} (${p.categoria})`);
            });
        } else {
            console.log('❌ Error cargando productos:', resultado.error);
        }
    } catch (error) {
        console.log('❌ Error en prueba de productos:', error);
    }
}

// Probar estado de caja
async function probarCaja() {
    try {
        console.log('\n=== PROBANDO CAJA ===');
        const estado = await window.cajaAPI.obtenerEstadoCaja();
        console.log('Estado de caja:', estado);
        
        if (estado.success) {
            console.log(`✅ Caja ${estado.cajaAbierta ? 'ABIERTA' : 'CERRADA'}`);
            if (estado.cajaAbierta) {
                console.log(`- Monto inicial: $${estado.montoInicial}`);
                console.log(`- Fecha apertura: ${estado.fechaApertura}`);
            }
        } else {
            console.log('❌ Error verificando estado de caja:', estado.error);
        }
    } catch (error) {
        console.log('❌ Error en prueba de caja:', error);
    }
}

// Ejecutar pruebas
async function ejecutarPruebas() {
    await probarProductos();
    await probarCaja();
    
    console.log('\n=== PRUEBAS COMPLETADAS ===');
    console.log('Consultar resultados arriba para evaluar funcionalidad');
}

// Auto-ejecutar si estamos en el contexto correcto
if (typeof window !== 'undefined' && window.productosAPI) {
    ejecutarPruebas();
} else {
    console.log('Script listo para ejecutar. Llamar ejecutarPruebas() desde DevTools');
}