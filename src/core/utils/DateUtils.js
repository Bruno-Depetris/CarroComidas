/**
 * Utilidades para manejo de fechas
 */
class DateUtils {
    /**
     * Obtiene la fecha local en formato ISO sin zona horaria
     * @param {Date} date - Fecha (por defecto, fecha actual)
     * @returns {string} Fecha en formato 'YYYY-MM-DD HH:mm:ss'
     */
    static getLocalISOString(date = new Date()) {
        const timezoneOffset = date.getTimezoneOffset() * 60000;
        const localTime = new Date(date.getTime() - timezoneOffset);
        return localTime.toISOString().slice(0, 19).replace('T', ' ');
    }

    /**
     * Obtiene solo la fecha en formato 'YYYY-MM-DD'
     * @param {Date} date - Fecha (por defecto, fecha actual)
     * @returns {string} Fecha en formato 'YYYY-MM-DD'
     */
    static getDateOnly(date = new Date()) {
        return this.getLocalISOString(date).slice(0, 10);
    }

    /**
     * Obtiene el primer día de la semana actual
     * @param {Date} date - Fecha de referencia (por defecto, fecha actual)
     * @returns {string} Fecha del primer día de la semana en formato 'YYYY-MM-DD'
     */
    static getStartOfWeek(date = new Date()) {
        const start = new Date(date);
        start.setDate(date.getDate() - date.getDay());
        return this.getDateOnly(start);
    }

    /**
     * Obtiene el último día de la semana actual
     * @param {Date} date - Fecha de referencia (por defecto, fecha actual)
     * @returns {string} Fecha del último día de la semana en formato 'YYYY-MM-DD'
     */
    static getEndOfWeek(date = new Date()) {
        const end = new Date(date);
        end.setDate(date.getDate() + (6 - date.getDay()));
        return this.getDateOnly(end);
    }

    /**
     * Obtiene el primer día del mes actual
     * @param {Date} date - Fecha de referencia (por defecto, fecha actual)
     * @returns {string} Fecha del primer día del mes en formato 'YYYY-MM-DD'
     */
    static getStartOfMonth(date = new Date()) {
        const start = new Date(date.getFullYear(), date.getMonth(), 1);
        return this.getDateOnly(start);
    }

    /**
     * Obtiene el último día del mes actual
     * @param {Date} date - Fecha de referencia (por defecto, fecha actual)
     * @returns {string} Fecha del último día del mes en formato 'YYYY-MM-DD'
     */
    static getEndOfMonth(date = new Date()) {
        const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        return this.getDateOnly(end);
    }

    /**
     * Obtiene la fecha de ayer
     * @returns {string} Fecha de ayer en formato 'YYYY-MM-DD'
     */
    static getYesterday() {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return this.getDateOnly(yesterday);
    }

    /**
     * Formatea una fecha para mostrar al usuario
     * @param {string|Date} date - Fecha a formatear
     * @param {string} locale - Localización (por defecto 'es-AR')
     * @returns {string} Fecha formateada
     */
    static formatForDisplay(date, locale = 'es-AR') {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        return dateObj.toLocaleDateString(locale, {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    }

    /**
     * Formatea una fecha y hora para mostrar al usuario
     * @param {string|Date} date - Fecha a formatear
     * @param {string} locale - Localización (por defecto 'es-AR')
     * @returns {string} Fecha y hora formateadas
     */
    static formatDateTimeForDisplay(date, locale = 'es-AR') {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        return dateObj.toLocaleString(locale);
    }

    /**
     * Valida si una fecha es válida
     * @param {string|Date} date - Fecha a validar
     * @returns {boolean} True si la fecha es válida
     */
    static isValidDate(date) {
        const dateObj = typeof date === 'string' ? new Date(date) : date;
        return dateObj instanceof Date && !isNaN(dateObj.getTime());
    }

    /**
     * Compara dos fechas (solo la parte de la fecha, sin hora)
     * @param {string|Date} date1 - Primera fecha
     * @param {string|Date} date2 - Segunda fecha
     * @returns {number} -1 si date1 < date2, 0 si son iguales, 1 si date1 > date2
     */
    static compareDates(date1, date2) {
        const d1 = this.getDateOnly(typeof date1 === 'string' ? new Date(date1) : date1);
        const d2 = this.getDateOnly(typeof date2 === 'string' ? new Date(date2) : date2);
        
        if (d1 < d2) return -1;
        if (d1 > d2) return 1;
        return 0;
    }

    /**
     * Obtiene el rango de fechas según el período especificado
     * @param {string} period - Período ('hoy', 'ayer', 'semana', 'mes')
     * @returns {Object} Objeto con fechaInicio y fechaFin
     */
    static getDateRangeForPeriod(period) {
        const today = new Date();
        
        switch (period) {
            case 'hoy':
                return {
                    fechaInicio: this.getDateOnly(today),
                    fechaFin: this.getDateOnly(today)
                };
            case 'ayer':
                const yesterday = this.getYesterday();
                return {
                    fechaInicio: yesterday,
                    fechaFin: yesterday
                };
            case 'semana':
                return {
                    fechaInicio: this.getStartOfWeek(today),
                    fechaFin: this.getEndOfWeek(today)
                };
            case 'mes':
                return {
                    fechaInicio: this.getStartOfMonth(today),
                    fechaFin: this.getEndOfMonth(today)
                };
            default:
                return {
                    fechaInicio: this.getDateOnly(today),
                    fechaFin: this.getDateOnly(today)
                };
        }
    }
}

module.exports = DateUtils;