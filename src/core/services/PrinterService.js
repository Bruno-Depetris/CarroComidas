const escpos = require('escpos');
const { ipcMain } = require('electron');

escpos.USB = require('escpos-usb');
const usb = require('usb');

/**
 * Servicio para manejo de impresión
 */
class PrinterService {
    constructor() {
        this.setupHandlers();
    }

    /**
     * Configura los handlers de IPC para impresión
     */
    setupHandlers() {
        // Listar impresoras conectadas por USB
        ipcMain.handle('impresion:obtenerImpresoras', async () => {
            return this.obtenerImpresoras();
        });

        // Test de impresión
        ipcMain.handle('impresion:test', async () => {
            return this.testImpresion();
        });

        // Imprimir comanda
        ipcMain.handle('impresion:imprimirComanda', async (event, datosVenta) => {
            return this.imprimirComanda(datosVenta);
        });
    }

    /**
     * Obtiene lista de impresoras USB disponibles
     * @returns {Object} Lista de impresoras
     */
    async obtenerImpresoras() {
        try {
            const devices = usb.getDeviceList();

            const impresoras = devices.map(d => ({
                vendorId: '0x' + d.deviceDescriptor.idVendor.toString(16).padStart(4, '0'),
                productId: '0x' + d.deviceDescriptor.idProduct.toString(16).padStart(4, '0'),
                description: `USB Device ${d.deviceDescriptor.idVendor}:${d.deviceDescriptor.idProduct}`
            }));

            return { 
                success: true, 
                impresoras, 
                count: impresoras.length 
            };
        } catch (error) {
            console.error('Error obteniendo impresoras:', error);
            return { 
                success: false, 
                error: error.message, 
                impresoras: [] 
            };
        }
    }

    /**
     * Realiza un test de impresión
     * @returns {Promise<Object>} Resultado del test
     */
    async testImpresion() {
        try {
            const device = new escpos.USB();
            const printer = new escpos.Printer(device);

            return new Promise((resolve, reject) => {
                device.open((error) => {
                    if (error) {
                        reject({ success: false, error: error.message });
                        return;
                    }

                    printer
                        .font('a')
                        .align('ct')
                        .style('bu')
                        .size(1, 1)
                        .text('TEST IMPRESORA')
                        .text('----------------')
                        .text('Funcionando OK!')
                        .cut()
                        .close(() => {
                            resolve({ success: true, message: 'Test impreso correctamente' });
                        });
                });
            });
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * Imprime una comanda
     * @param {Object} datosVenta - Datos de la venta a imprimir
     * @returns {Promise<Object>} Resultado de la impresión
     */
    async imprimirComanda(datosVenta) {
        try {
            // Intentar usar servidor de impresión local si está disponible
            try {
                const response = await fetch('http://localhost:50000/print', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(datosVenta)
                });
                
                if (response.ok) {
                    const resultado = await response.json();
                    console.log('[PRINTER SERVICE] Impresión enviada al servidor:', resultado);
                    return { success: true, message: 'Comanda enviada a impresión' };
                }
            } catch (fetchError) {
                console.log('[PRINTER SERVICE] Servidor de impresión no disponible, usando impresión directa');
            }

            // Fallback a impresión directa
            return await this.imprimirComandaDirecta(datosVenta);
        } catch (error) {
            console.error('[PRINTER SERVICE] Error en impresión:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Imprime una comanda directamente usando ESC/POS
     * @param {Object} datosVenta - Datos de la venta
     * @returns {Promise<Object>} Resultado de la impresión
     */
    async imprimirComandaDirecta(datosVenta) {
        return new Promise((resolve, reject) => {
            try {
                const device = new escpos.USB();
                const printer = new escpos.Printer(device, {
                    encoding: 'GB18030',
                    width: 42
                });

                device.open((error) => {
                    if (error) {
                        console.error('Error abriendo dispositivo:', error);
                        reject({ success: false, error: error.message });
                        return;
                    }

                    const fecha = new Date(datosVenta.fecha).toLocaleString('es-AR');

                    printer
                        .hardware('init')
                        .font('a')
                        .align('ct')
                        .style('b')
                        .size(1, 1)
                        .text('COMANDA')
                        .text(`#${datosVenta.id}`)
                        .text('========================')
                        .align('lt')
                        .style('normal')
                        .size(0, 0)
                        .text(`Fecha: ${fecha}`)
                        .text(`Método: ${datosVenta.metodoPago.toUpperCase()}`)
                        .text('------------------------');

                    printer
                        .style('b')
                        .text('PRODUCTOS:')
                        .style('normal')
                        .text('------------------------');

                    datosVenta.productos.forEach(producto => {
                        let nombre = producto.nombre;
                        if (nombre.length > 24) {
                            nombre = nombre.substring(0, 21) + '...';
                        }

                        const subtotal = (producto.precioUnitario * producto.cantidad).toFixed(2);

                        printer
                            .text(nombre)
                            .text(`  ${producto.cantidad} x $${producto.precioUnitario.toFixed(2)}`)
                            .align('rt')
                            .text(`$${subtotal}`)
                            .align('lt')
                            .text(' ');
                    });

                    printer
                        .text('========================')
                        .style('b')
                        .align('ct')
                        .text(`TOTAL: $${datosVenta.total.toFixed(2)}`)
                        .style('normal')
                        .text(' ')
                        .text(' ')
                        .align('ct')
                        .text('¡Gracias por su compra!')
                        .text(' ')
                        .feed(2)
                        .cut()
                        .close((error) => {
                            if (error) {
                                console.error('Error cerrando impresora:', error);
                                reject({ success: false, error: error.message });
                            } else {
                                resolve({ success: true, message: 'Comanda impresa correctamente' });
                            }
                        });
                });
            } catch (error) {
                reject({ success: false, error: error.message });
            }
        });
    }
}

module.exports = PrinterService;