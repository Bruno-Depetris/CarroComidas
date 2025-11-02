# CarroComidas - Documentación de Arquitectura Refactorizada

## Resumen de Cambios

Este documento describe las mejoras implementadas en el proyecto CarroComidas para crear una arquitectura más modular, mantenible y escalable.

## Arquitectura Anterior (Problemas Identificados)

- **Alto acoplamiento**: Handlers accedían directamente a repositorios
- **Código duplicado**: Lógica repetida en múltiples lugares
- **Violación de principios SOLID**: Clases con múltiples responsabilidades
- **Manejo de errores inconsistente**: Sin estándares para manejo de errores
- **Código sin sentido**: Lógica comentada e innecesaria
- **Falta de validaciones**: Validaciones esparcidas y no reutilizables

## Nueva Arquitectura

### Estructura de Directorios

```
src/
├── core/                          # Núcleo de la aplicación
│   ├── constants/                 # Constantes de la aplicación
│   │   └── AppConstants.js        # Constantes centralizadas
│   ├── interfaces/                # Interfaces y contratos
│   │   ├── IRepository.js         # Interface para repositorios
│   │   └── IService.js            # Interface para servicios
│   ├── services/                  # Servicios de negocio
│   │   ├── BaseService.js         # Servicio base
│   │   ├── ProductosService.js    # Lógica de negocio de productos
│   │   └── PrinterService.js      # Servicio de impresión
│   └── utils/                     # Utilidades comunes
│       ├── ErrorHandler.js        # Manejo centralizado de errores
│       ├── Validator.js           # Validaciones reutilizables
│       └── DateUtils.js           # Utilidades de fechas
├── database/
│   ├── repositories/
│   │   └── BaseRepository.js      # Repositorio base con CRUD común
│   └── models/                    # Modelos mejorados
├── main/                          # Proceso principal de Electron
│   ├── main.js                    # Aplicación principal refactorizada
│   └── handlers/                  # Handlers como capa de presentación
└── renderer/
    └── utils/
        └── FrontendUtils.js       # Utilidades para el frontend
```

### Principios Implementados

#### 1. **Separación de Responsabilidades**
- **Handlers**: Solo manejan la comunicación IPC y delegación
- **Services**: Contienen toda la lógica de negocio
- **Repositories**: Solo manejan acceso a datos
- **Models**: Representan entidades con validaciones básicas

#### 2. **Inversión de Dependencias**
- Los servicios dependen de abstracciones (interfaces)
- Los repositorios implementan interfaces comunes
- Inyección de dependencias en constructores

#### 3. **Principio DRY (Don't Repeat Yourself)**
- Utilidades comunes centralizadas
- Validaciones reutilizables
- Manejo de errores estandarizado

#### 4. **Principio de Responsabilidad Única**
- Cada clase tiene una única razón para cambiar
- Servicios especializados por dominio
- Utilidades específicas por funcionalidad

## Componentes Principales

### Core/Constants/AppConstants.js
Centraliza todas las constantes de la aplicación:
- Estados de caja
- Métodos de pago
- Mensajes del sistema
- Configuración de UI

### Core/Utils/ErrorHandler.js
Manejo estandarizado de errores:
- Respuestas de error consistentes
- Logging centralizado
- Categorización de errores

### Core/Utils/Validator.js
Validaciones reutilizables:
- Validación de productos
- Validación de ventas
- Validación de movimientos
- Validaciones básicas (email, números, etc.)

### Core/Services/BaseService.js
Funcionalidad común para todos los servicios:
- Wrapper para manejo de errores
- Validaciones automáticas
- Respuestas estandarizadas

### Database/Repositories/BaseRepository.js
Operaciones CRUD comunes:
- Implementa interface IRepository
- Métodos básicos (find, insert, update, delete)
- Manejo seguro de consultas SQL

### Renderer/Utils/FrontendUtils.js
Utilidades para el frontend:
- Escape de HTML
- Formateo de fechas y monedas
- Notificaciones toast
- Validaciones de formularios

## Beneficios de la Refactorización

### 1. **Mantenibilidad**
- Código más organizado y fácil de entender
- Separación clara de responsabilidades
- Documentación mejorada

### 2. **Escalabilidad**
- Fácil agregar nuevas funcionalidades
- Estructura modular
- Componentes reutilizables

### 3. **Testabilidad**
- Dependencias inyectadas
- Lógica aislada en servicios
- Interfaces para mocking

### 4. **Robustez**
- Manejo de errores consistente
- Validaciones centralizadas
- Logging mejorado

### 5. **Rendimiento**
- Código optimizado
- Eliminación de duplicaciones
- Consultas SQL más eficientes

## Ejemplo de Uso

### Antes (Acoplado)
```javascript
class ProductosHandler {
    constructor() {
        this.productosRepository = new ProductosRepository();
    }
    
    insertarProducto(datosProducto) {
        // Validaciones inline
        // Lógica de negocio mezclada
        // Manejo de errores inconsistente
    }
}
```

### Después (Desacoplado)
```javascript
class ProductosHandler {
    constructor() {
        this.productosService = new ProductosService();
    }
    
    async insertarProducto(datosProducto) {
        return await this.productosService.crearProducto(datosProducto);
    }
}

class ProductosService extends BaseService {
    async crearProducto(datosProducto) {
        return this.executeOperation(async () => {
            // Validaciones automáticas
            // Lógica de negocio centralizada
            // Manejo de errores estandardizado
        });
    }
}
```

## Guías de Desarrollo

### Agregar Nueva Funcionalidad

1. **Crear Modelo** (si es necesario)
   - Extender de clase base si aplica
   - Implementar validaciones internas
   - Métodos de transformación

2. **Crear Repositorio**
   - Extender BaseRepository
   - Implementar métodos específicos
   - Usar executeQuery para seguridad

3. **Crear Servicio**
   - Extender BaseService
   - Implementar lógica de negocio
   - Usar validateAndPrepare para validaciones

4. **Crear/Actualizar Handler**
   - Delegar a servicio
   - Adaptar respuestas si es necesario
   - Mantener simple

### Estándares de Código

1. **Naming Conventions**
   - Clases: PascalCase
   - Métodos: camelCase
   - Constantes: UPPER_SNAKE_CASE

2. **Estructura de Archivos**
   - Un archivo por clase
   - Nombres descriptivos
   - Organización por responsabilidad

3. **Documentación**
   - JSDoc para métodos públicos
   - Comentarios explicativos
   - README actualizado

## Migración de Código Existente

Para migrar código existente a la nueva arquitectura:

1. Identificar la responsabilidad del código
2. Mover lógica de negocio a servicios
3. Extraer validaciones a Validator
4. Usar ErrorHandler para errores
5. Actualizar handlers para delegar a servicios

## Siguientes Pasos

1. **Testing**: Implementar pruebas unitarias e integración
2. **Performance**: Optimizar consultas y procesos
3. **Features**: Agregar nuevas funcionalidades siguiendo la arquitectura
4. **Documentation**: Completar documentación de APIs
5. **Monitoring**: Agregar métricas y logging avanzado

## Conclusión

La refactorización implementada transforma el proyecto de un código monolítico y acoplado a una arquitectura modular, mantenible y escalable. Los principios SOLID y las mejores prácticas de desarrollo están ahora integrados en toda la aplicación, facilitando el mantenimiento y la evolución futura del sistema.