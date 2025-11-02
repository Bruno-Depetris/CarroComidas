(function() {
    'use strict';

    /**
     * Renderer para el dashboard
     * Maneja la visualización de datos del dashboard con gráficos y estadísticas
     */
    class DashboardRenderer {
        constructor() {
            console.log('[DASHBOARD] Inicializando renderer');
            this.datos = null;
            this.periodo = 'hoy';
            this.charts = {
                ventas: null,
                pagos: null
            };
            
            // Inicializar después de que el DOM esté listo
            setTimeout(() => {
                this.init();
            }, 100);
        }

        /**
         * Inicializa el dashboard
         */
        async init() {
            try {
                this.setupEventListeners();
                await this.cargarDatos();
            } catch (error) {
                console.error('[DASHBOARD] Error en inicialización:', error);
                FrontendUtils.handleError(error, 'Error al inicializar el dashboard');
            }
        }

        /**
         * Configura los event listeners
         */
        setupEventListeners() {
            // Cambio de período
            const filtroPeriodo = document.getElementById('filtro-periodo');
            if (filtroPeriodo) {
                filtroPeriodo.addEventListener('change', (e) => {
                    this.periodo = e.target.value;
                    this.manejarCambioPeriodo();
                });
            }

            // Botón de refrescar
            const btnRefrescar = document.getElementById('refrescar-dashboard');
            if (btnRefrescar) {
                btnRefrescar.addEventListener('click', () => {
                    this.refrescarDatos();
                });
            }

            // Aplicar rango personalizado
            const btnAplicarRango = document.getElementById('aplicar-rango');
            if (btnAplicarRango) {
                btnAplicarRango.addEventListener('click', () => {
                    this.aplicarRangoPersonalizado();
                });
            }
        }

        /**
         * Maneja el cambio de período
         */
        manejarCambioPeriodo() {
            const rangoPersonalizado = document.getElementById('rango-personalizado');
            
            if (this.periodo === 'personalizado') {
                if (rangoPersonalizado) {
                    rangoPersonalizado.style.display = 'block';
                }
            } else {
                if (rangoPersonalizado) {
                    rangoPersonalizado.style.display = 'none';
                }
                this.cargarDatos();
            }
        }

        /**
         * Aplica filtro por rango personalizado
         */
        async aplicarRangoPersonalizado() {
            const fechaInicio = document.getElementById('fecha-inicio')?.value;
            const fechaFin = document.getElementById('fecha-fin')?.value;

            // Validar fechas
            if (!fechaInicio || !fechaFin) {
                FrontendUtils.showToast('Selecciona ambas fechas', 'error');
                return;
            }

            if (new Date(fechaInicio) > new Date(fechaFin)) {
                FrontendUtils.showToast('La fecha de inicio debe ser anterior a la fecha de fin', 'error');
                return;
            }

            await this.cargarDatosPorRango(fechaInicio, fechaFin);
        }

        /**
         * Refresca los datos con animación
         */
        async refrescarDatos() {
            const btn = document.getElementById('refrescar-dashboard');
            if (btn) {
                btn.style.animation = 'spin 0.5s linear';
                setTimeout(() => {
                    btn.style.animation = '';
                }, 500);
            }
            await this.cargarDatos();
        }

        /**
         * Obtiene el rango de fechas según el período seleccionado
         * @returns {Object|null} Objeto con fechas o null para período específico
         */
        obtenerRangoFechas() {
            const hoy = new Date();

            switch (this.periodo) {
                case 'hoy':
                    return FrontendUtils.getDateOnly(hoy);
                case 'ayer':
                    const ayer = new Date(hoy);
                    ayer.setDate(hoy.getDate() - 1);
                    return FrontendUtils.getDateOnly(ayer);
                case 'semana':
                case 'mes':
                    return null; // Se manejará en cargarDatos
                default:
                    return FrontendUtils.getDateOnly(hoy);
            }
        }

        /**
         * Carga los datos según el período seleccionado
         */
        async cargarDatos() {
            try {
                if (this.periodo === 'semana' || this.periodo === 'mes') {
                    const hoy = new Date();
                    let fechaInicio, fechaFin;

                    if (this.periodo === 'semana') {
                        fechaInicio = this.getStartOfWeek(hoy);
                        fechaFin = this.getEndOfWeek(hoy);
                    } else {
                        fechaInicio = this.getStartOfMonth(hoy);
                        fechaFin = this.getEndOfMonth(hoy);
                    }

                    await this.cargarDatosPorRango(fechaInicio, fechaFin);
                    return;
                }

                const fechaConsulta = this.obtenerRangoFechas();
                const resultado = await window.resumenAPI.obtenerPorFecha(fechaConsulta);

                this.procesarResultado(resultado);
            } catch (error) {
                console.error('[DASHBOARD] Error cargando datos:', error);
                FrontendUtils.handleError(error, 'Error al cargar datos del dashboard');
                this.mostrarDatosVacios();
            }
        }

        /**
         * Carga datos por rango de fechas
         * @param {string} fechaInicio - Fecha de inicio
         * @param {string} fechaFin - Fecha de fin
         */
        async cargarDatosPorRango(fechaInicio, fechaFin) {
            try {
                const resultado = await window.resumenAPI.obtenerPorRango(fechaInicio, fechaFin);
                this.procesarResultado(resultado);
            } catch (error) {
                console.error('[DASHBOARD] Error cargando datos por rango:', error);
                FrontendUtils.handleError(error, 'Error al cargar datos por rango');
                this.mostrarDatosVacios();
            }
        }

        /**
         * Procesa el resultado de la consulta
         * @param {Object} resultado - Resultado de la API
         */
        procesarResultado(resultado) {
            if (resultado && resultado.success) {
                this.datos = resultado.data;
                this.renderizarDashboard();
            } else {
                this.mostrarDatosVacios();
                if (resultado && resultado.error) {
                    FrontendUtils.showToast(resultado.error, 'error');
                }
            }
        }

        /**
         * Renderiza el dashboard completo
         */
        renderizarDashboard() {
            if (!this.datos) {
                this.mostrarDatosVacios();
                return;
            }

            this.renderizarEstadisticas();
            this.renderizarProductosMasVendidos();
            this.renderizarActividadReciente();
            this.renderizarGraficos();
        }

        /**
         * Renderiza las estadísticas principales
         */
        renderizarEstadisticas() {
            // Total de ventas
            const totalVentas = this.datos.totalVentas || 0;
            this.actualizarElemento('total-ventas-dashboard', totalVentas);
            
            // Ingresos totales (ventas + movimientos de ingreso)
            const ingresosTotales = (this.datos.ingresosTotales || 0) + (this.datos.movimientosIngresos || 0);
            this.actualizarElemento('total-ingresos-dashboard', FrontendUtils.formatCurrency(ingresosTotales));
            
            // Egresos
            const egresos = this.datos.movimientosEgresos || 0;
            this.actualizarElemento('total-egresos-dashboard', FrontendUtils.formatCurrency(egresos));
            
            // Balance neto
            const balance = ingresosTotales - egresos;
            this.actualizarElemento('balance-neto-dashboard', FrontendUtils.formatCurrency(balance));
        }

        /**
         * Renderiza la sección de productos más vendidos
         */
        renderizarProductosMasVendidos() {
            const container = document.getElementById('productos-vendidos');
            if (!container) return;
            
            if (this.datos.productoMasVendido) {
                container.innerHTML = `
                    <div class="producto-item">
                        <div class="producto-ranking">1</div>
                        <div class="producto-info">
                            <div class="producto-nombre">${FrontendUtils.escapeHTML(this.datos.productoMasVendido)}</div>
                            <div class="producto-cantidad">Producto más vendido</div>
                        </div>
                    </div>
                `;
            } else {
                container.innerHTML = FrontendUtils.createEmptyState(
                    FrontendUtils.icons.sadFace,
                    'Sin datos',
                    'No hay productos vendidos en este período'
                );
            }
        }

        /**
         * Renderiza la actividad reciente
         */
        renderizarActividadReciente() {
            const container = document.getElementById('actividad-reciente');
            if (!container) return;
            
            const actividades = this.construirActividadesRecientes();
            
            if (actividades.length > 0) {
                container.innerHTML = actividades.map(act => `
                    <div class="actividad-item">
                        <div class="actividad-icon ${act.tipo}">
                            ${act.icono}
                        </div>
                        <div class="actividad-contenido">
                            <div class="actividad-titulo">${FrontendUtils.escapeHTML(act.titulo)}</div>
                            <div class="actividad-descripcion">${FrontendUtils.escapeHTML(act.descripcion)}</div>
                        </div>
                        <div class="actividad-tiempo">${FrontendUtils.escapeHTML(act.tiempo)}</div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = FrontendUtils.createEmptyState(
                    FrontendUtils.icons.clock,
                    'Sin actividad',
                    'No hay actividad registrada en este período'
                );
            }
        }

        /**
         * Construye la lista de actividades recientes
         * @returns {Array} Lista de actividades
         */
        construirActividadesRecientes() {
            const actividades = [];
            
            // Ventas
            if (this.datos.totalVentas && this.datos.totalVentas > 0) {
                actividades.push({
                    tipo: 'venta',
                    icono: this.getIconoActividad('venta'),
                    titulo: `${this.datos.totalVentas} Venta${this.datos.totalVentas > 1 ? 's' : ''}`,
                    descripcion: `Total: ${FrontendUtils.formatCurrency(this.datos.ingresosTotales || 0)}`,
                    tiempo: 'Hoy'
                });
            }
            
            // Ingresos totales
            const ingresosTotales = (this.datos.ingresosTotales || 0) + (this.datos.movimientosIngresos || 0);
            if (ingresosTotales > 0) {
                actividades.push({
                    tipo: 'ingreso',
                    icono: this.getIconoActividad('movimiento'),
                    titulo: 'Ingresos totales',
                    descripcion: FrontendUtils.formatCurrency(ingresosTotales),
                    tiempo: 'Hoy'
                });
            }
            
            // Egresos
            if (this.datos.movimientosEgresos && this.datos.movimientosEgresos > 0) {
                actividades.push({
                    tipo: 'egreso',
                    icono: this.getIconoActividad('movimiento'),
                    titulo: 'Egresos registrados',
                    descripcion: FrontendUtils.formatCurrency(this.datos.movimientosEgresos),
                    tiempo: 'Hoy'
                });
            }

            return actividades;
        }

        /**
         * Renderiza los gráficos
         */
        renderizarGraficos() {
            this.destruirGraficos();
            this.renderizarGraficoMetodosPago();
            
            if (this.datos.ventasPorDia && this.datos.ventasPorDia.length > 0) {
                this.renderizarGraficoVentas();
            } else {
                this.mostrarMensajeGrafico('grafico-ventas', 'Gráfico no disponible', 'No hay datos de ventas por día');
            }
        }

        /**
         * Renderiza el gráfico de ventas por día
         */
        renderizarGraficoVentas() {
            const canvas = document.getElementById('grafico-ventas');
            if (!canvas) return;

            this.limpiarMensajesGrafico(canvas);
            canvas.style.display = 'block';

            const labels = this.datos.ventasPorDia.map(d => {
                const fecha = new Date(d.fecha);
                return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
            });

            this.charts.ventas = new Chart(canvas, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Ventas ($)',
                        data: this.datos.ventasPorDia.map(d => d.total),
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        tension: 0.4,
                        fill: true,
                        pointBackgroundColor: '#667eea',
                        pointBorderColor: '#fff',
                        pointBorderWidth: 2,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    }]
                },
                options: this.getChartOptions('ventas')
            });
        }

        /**
         * Renderiza el gráfico de métodos de pago
         */
        renderizarGraficoMetodosPago() {
            const canvas = document.getElementById('grafico-pagos');
            if (!canvas) return;

            this.limpiarMensajesGrafico(canvas);

            const metodosPago = {
                'Efectivo': this.datos.ingresosEfectivo || 0,
                'Transferencia': this.datos.ingresosTransferencia || 0, 
                'Débito': this.datos.ingresosDebito || 0
            };

            const tieneDatos = Object.values(metodosPago).some(valor => valor > 0);
            
            if (!tieneDatos) {
                this.mostrarMensajeGrafico('grafico-pagos', 'Sin datos', 'No hay datos de métodos de pago');
                return;
            }

            canvas.style.display = 'block';

            this.charts.pagos = new Chart(canvas, {
                type: 'doughnut',
                data: {
                    labels: Object.keys(metodosPago),
                    datasets: [{
                        data: Object.values(metodosPago),
                        backgroundColor: ['#48bb78', '#4299e1', '#ed8936'],
                        borderWidth: 0
                    }]
                },
                options: this.getChartOptions('pagos')
            });
        }

        /**
         * Obtiene las opciones de configuración para los gráficos
         * @param {string} tipo - Tipo de gráfico
         * @returns {Object} Opciones del gráfico
         */
        getChartOptions(tipo) {
            const baseOptions = {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                size: 12,
                                family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto'
                            }
                        }
                    }
                }
            };

            if (tipo === 'ventas') {
                baseOptions.plugins.tooltip = {
                    callbacks: {
                        label: function(context) {
                            return `Ventas: ${FrontendUtils.formatCurrency(context.parsed.y)}`;
                        }
                    }
                };
                baseOptions.scales = {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return FrontendUtils.formatCurrency(value, '$');
                            }
                        }
                    }
                };
            } else if (tipo === 'pagos') {
                baseOptions.plugins.tooltip = {
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${FrontendUtils.formatCurrency(context.parsed)}`;
                        }
                    }
                };
            }

            return baseOptions;
        }

        /**
         * Muestra un mensaje en lugar del gráfico
         * @param {string} canvasId - ID del canvas
         * @param {string} title - Título del mensaje
         * @param {string} description - Descripción del mensaje
         */
        mostrarMensajeGrafico(canvasId, title, description) {
            const canvas = document.getElementById(canvasId);
            if (!canvas) return;

            const card = canvas.closest('.grafico-card');
            this.limpiarMensajesGrafico(canvas);
            canvas.style.display = 'none';
            
            const mensaje = document.createElement('div');
            mensaje.className = 'empty-state';
            mensaje.innerHTML = FrontendUtils.createEmptyState(
                FrontendUtils.icons.chart,
                title,
                description
            );
            card.querySelector('.card-body').appendChild(mensaje);
        }

        /**
         * Limpia mensajes de gráfico existentes
         * @param {HTMLElement} canvas - Elemento canvas
         */
        limpiarMensajesGrafico(canvas) {
            const card = canvas.closest('.grafico-card');
            const mensajes = card.querySelectorAll('.empty-state');
            mensajes.forEach(msg => msg.remove());
        }

        /**
         * Destruye los gráficos existentes
         */
        destruirGraficos() {
            Object.values(this.charts).forEach(chart => {
                if (chart) {
                    chart.destroy();
                }
            });
            this.charts = { ventas: null, pagos: null };
        }

        /**
         * Muestra el estado vacío en todo el dashboard
         */
        mostrarDatosVacios() {
            this.actualizarElemento('total-ventas-dashboard', '0');
            this.actualizarElemento('total-ingresos-dashboard', FrontendUtils.formatCurrency(0));
            this.actualizarElemento('total-egresos-dashboard', FrontendUtils.formatCurrency(0));
            this.actualizarElemento('balance-neto-dashboard', FrontendUtils.formatCurrency(0));

            // Limpiar secciones
            this.mostrarSeccionVacia('productos-vendidos', 'Sin productos vendidos', 'No hay datos de productos para mostrar');
            this.mostrarSeccionVacia('actividad-reciente', 'Sin actividad', 'No hay actividad registrada en este período');
            
            // Limpiar gráficos
            this.mostrarMensajeGrafico('grafico-ventas', 'Gráfico no disponible', 'No hay datos de ventas');
            this.mostrarMensajeGrafico('grafico-pagos', 'Sin datos', 'No hay datos de métodos de pago');
        }

        /**
         * Muestra una sección vacía
         * @param {string} containerId - ID del contenedor
         * @param {string} title - Título
         * @param {string} description - Descripción
         */
        mostrarSeccionVacia(containerId, title, description) {
            const container = document.getElementById(containerId);
            if (container) {
                container.innerHTML = FrontendUtils.createEmptyState(
                    FrontendUtils.icons.info,
                    title,
                    description
                );
            }
        }

        /**
         * Actualiza el contenido de un elemento
         * @param {string} elementId - ID del elemento
         * @param {string} content - Contenido a mostrar
         */
        actualizarElemento(elementId, content) {
            const element = document.getElementById(elementId);
            if (element) {
                element.textContent = content;
            }
        }

        /**
         * Obtiene el icono para un tipo de actividad
         * @param {string} tipo - Tipo de actividad
         * @returns {string} HTML del icono
         */
        getIconoActividad(tipo) {
            const iconos = {
                venta: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>',
                movimiento: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>',
                caja: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>'
            };
            return iconos[tipo] || iconos.movimiento;
        }

        /**
         * Obtiene el inicio de la semana
         * @param {Date} date - Fecha de referencia
         * @returns {string} Fecha en formato YYYY-MM-DD
         */
        getStartOfWeek(date) {
            const start = new Date(date);
            start.setDate(date.getDate() - date.getDay());
            return this.getDateOnly(start);
        }

        /**
         * Obtiene el fin de la semana
         * @param {Date} date - Fecha de referencia
         * @returns {string} Fecha en formato YYYY-MM-DD
         */
        getEndOfWeek(date) {
            const end = new Date(date);
            end.setDate(date.getDate() + (6 - date.getDay()));
            return this.getDateOnly(end);
        }

        /**
         * Obtiene el inicio del mes
         * @param {Date} date - Fecha de referencia
         * @returns {string} Fecha en formato YYYY-MM-DD
         */
        getStartOfMonth(date) {
            const start = new Date(date.getFullYear(), date.getMonth(), 1);
            return this.getDateOnly(start);
        }

        /**
         * Obtiene el fin del mes
         * @param {Date} date - Fecha de referencia
         * @returns {string} Fecha en formato YYYY-MM-DD
         */
        getEndOfMonth(date) {
            const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
            return this.getDateOnly(end);
        }

        /**
         * Obtiene solo la fecha en formato YYYY-MM-DD
         * @param {Date} date - Fecha
         * @returns {string} Fecha formateada
         */
        getDateOnly(date) {
            const timezoneOffset = date.getTimezoneOffset() * 60000;
            const localTime = new Date(date.getTime() - timezoneOffset);
            return localTime.toISOString().slice(0, 10);
        }
    }

    // Inicializar cuando el DOM esté listo
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        window.dashboardApp = new DashboardRenderer();
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            window.dashboardApp = new DashboardRenderer();
        });
    }
})();