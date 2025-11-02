# 🍕 CarroComidas - Sistema de Gestión de Comidas (Refactorizado)

![Electron](https://img.shields.io/badge/Electron-2B2E3A?style=for-the-badge&logo=electron&logoColor=9FEAF9)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

Una aplicación de escritorio desarrollada con Electron para la gestión integral de ventas de comida, control de inventario y administración de caja. **Completamente refactorizada** para implementar una arquitectura modular y mantenible.

## 🏗️ Arquitectura Refactorizada

Este proyecto ha sido completamente refactorizado para implementar una arquitectura modular y mantenible. Ver [ARCHITECTURE.md](ARCHITECTURE.md) para detalles completos.

### 🎯 Mejoras Implementadas

- ✅ **Arquitectura Modular**: Separación clara de responsabilidades
- ✅ **Principios SOLID**: Código mantenible y escalable  
- ✅ **Manejo de Errores Robusto**: Sistema centralizado de errores
- ✅ **Validaciones Reutilizables**: Validaciones consistentes en toda la app
- ✅ **Interfaces Definidas**: Contratos claros entre componentes
- ✅ **Código Limpio**: Eliminación de duplicaciones y código muerto
- ✅ **Utilidades Centralizadas**: Funciones comunes reutilizables
- ✅ **Logging Mejorado**: Sistema de logs estructurado

## ✨ Características

- 🛒 **Sistema de Ventas** - Registro rápido y eficiente de pedidos
- 📦 **Gestión de Inventario** - Control de productos con validaciones robustas
- 💰 **Administración de Caja** - Control de ingresos, egresos y cierre diario
- 📊 **Dashboard Avanzado** - Reportes y estadísticas en tiempo real con gráficos
- 📈 **Historial de Movimientos** - Registro completo de transacciones
- 💾 **Base de Datos Optimizada** - Almacenamiento seguro con consultas eficientes
- 🖨️ **Sistema de Impresión** - Impresión de comandas con soporte ESC/POS

## 🚀 Instalación

### Prerrequisitos
- Node.js 16 o superior
- npm o yarn

### Pasos de instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/MauriP/CarroComidas.git
   cd CarroComidas
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Ejecutar en modo desarrollo**
   ```bash
   npm start
   ```

4. **Construir la aplicación**
   ```bash
   npm run make
   ```

## 🛠️ Arquitectura Técnica

### Stack Tecnológico
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Electron
- **Base de Datos**: SQLite (better-sqlite3)
- **Gráficos**: Chart.js
- **UI Components**: SweetAlert2, Notyf
- **Impresión**: ESC/POS (escpos)

### Estructura del Proyecto
```
src/
├── core/                    # Núcleo de la aplicación
│   ├── constants/           # Constantes centralizadas
│   ├── interfaces/          # Interfaces y contratos
│   ├── services/            # Lógica de negocio
│   └── utils/               # Utilidades comunes
├── database/
│   ├── connection/          # Conexión a base de datos
│   ├── models/              # Modelos de datos mejorados
│   └── repositories/        # Acceso a datos con BaseRepository
├── main/                    # Proceso principal Electron refactorizado
│   └── handlers/            # Handlers como capa de presentación
└── renderer/                # Proceso de renderizado optimizado
    ├── css/                 # Estilos
    ├── js/                  # Scripts del frontend refactorizados
    ├── utils/               # Utilidades del frontend
    └── views/               # Vistas HTML
```

## 🎯 Módulos Principales

### 🛒 Ventas
- Registro rápido de pedidos con validaciones
- Cálculo automático de totales
- Gestión de items por venta con controles de stock
- Impresión automática de comandas

### 📦 Catálogo de Productos
- CRUD completo con validaciones robustas
- Categorización avanzada de productos
- Control de disponibilidad
- Búsqueda y filtrado optimizado

### 💰 Caja
- Apertura y cierre de caja con controles de seguridad
- Control detallado de movimientos
- Resumen diario automatizado
- Balance en tiempo real

### 📊 Dashboard Avanzado
- Métricas de ventas en tiempo real
- Gráficos interactivos de métodos de pago
- Productos más vendidos
- Estadísticas financieras por período
- Actividad reciente detallada

### 📈 Historial de Movimientos
- Registro completo de transacciones
- Filtrado por fechas y tipos
- Exportación de reportes
- Análisis de tendencias

## 🔧 Desarrollo

### Agregar Nueva Funcionalidad

1. **Crear Modelo** (si es necesario)
   ```javascript
   class NuevoModelo {
       constructor(data) {
           // Implementar validaciones y transformaciones
       }
       
       validate() {
           // Validaciones del modelo
       }
   }
   ```

2. **Crear Repositorio**
   ```javascript
   class NuevoRepository extends BaseRepository {
       constructor() {
           super('nombre_tabla');
       }
       
       // Métodos específicos del repositorio
   }
   ```

3. **Crear Servicio**
   ```javascript
   class NuevoService extends BaseService {
       constructor() {
           super(new NuevoRepository());
       }
       
       // Lógica de negocio específica
   }
   ```

4. **Crear Handler**
   ```javascript
   class NuevoHandler {
       constructor() {
           this.service = new NuevoService();
       }
       
       // Delegación a servicios
   }
   ```

### Estándares de Código
- Usar ES6+ (async/await, destructuring, etc.)
- Documentar con JSDoc
- Seguir principios SOLID
- Manejar errores consistentemente usando ErrorHandler
- Validar datos usando Validator
- Usar constantes centralizadas

## 🐛 Resolución de Problemas

### Problemas Comunes

**Error de base de datos**
```bash
# Verificar permisos de escritura
# Revisar logs en consola de desarrollo
# Usar los métodos de BaseRepository para consultas seguras
```

**Problemas de impresión**
```bash
# Verificar conexión USB
# Usar PrinterService para manejo centralizado
# Comprobar drivers de impresora
```

**Errores de validación**
```bash
# Usar Validator para validaciones consistentes
# Revisar constantes en AppConstants
# Verificar formato de datos de entrada
```

## 📊 Comparación: Antes vs Después

### Antes de la Refactorización
- ❌ Código acoplado y difícil de mantener
- ❌ Duplicación de lógica en múltiples archivos
- ❌ Manejo de errores inconsistente
- ❌ Validaciones esparcidas sin estándares
- ❌ Arquitectura monolítica
- ❌ Consultas SQL directas sin protección

### Después de la Refactorización
- ✅ Arquitectura modular y escalable
- ✅ Código limpio siguiendo principios SOLID
- ✅ Manejo de errores centralizado con ErrorHandler
- ✅ Validaciones reutilizables con Validator
- ✅ Separación clara de responsabilidades
- ✅ Consultas seguras con BaseRepository
- ✅ Utilidades centralizadas para frontend y backend
- ✅ Interfaces bien definidas
- ✅ Documentación completa de la arquitectura

## 🛠️ Tecnologías Utilizadas

### Core
- **Electron** - Framework para aplicaciones de escritorio
- **Node.js** - Entorno de ejecución
- **SQLite** - Base de datos local con better-sqlite3

### Frontend
- **JavaScript ES6+** - Lenguaje de programación moderno
- **HTML5/CSS3** - Interfaz de usuario responsiva
- **Chart.js** - Gráficos interactivos
- **SweetAlert2** - Modales elegantes
- **Notyf** - Notificaciones toast

### Backend
- **ESC/POS** - Protocolo de impresión térmica
- **USB** - Comunicación con impresoras

## 🤝 Contribución

1. Fork el proyecto
2. Crear rama feature (`git checkout -b feature/AmazingFeature`)
3. Seguir la arquitectura establecida
4. Commit cambios (`git commit -m 'Add some AmazingFeature'`)
5. Push a la rama (`git push origin feature/AmazingFeature`)
6. Abrir Pull Request

### Guías de Contribución
- Seguir la arquitectura modular establecida
- Usar los servicios y utilidades existentes
- Escribir código documentado con JSDoc
- Incluir validaciones usando Validator
- Manejar errores con ErrorHandler
- Mantener el estilo de código consistente

## 📝 Licencia

Distribuido bajo la licencia ISC. Ver `LICENSE` para más información.

## 👥 Autor

**MauriP** - [GitHub](https://github.com/MauriP)

## 🙏 Agradecimientos

- Comunidad de Electron por el excelente framework
- Contribuidores de las librerías utilizadas
- Principios de Clean Architecture y SOLID
- Feedback de usuarios del sistema

---

📖 **Para más información técnica sobre la arquitectura refactorizada, consultar [ARCHITECTURE.md](ARCHITECTURE.md)**
