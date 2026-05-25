# TaskDashboard

[![React Native](https://img.shields.io/badge/React%20Native-0.73-61DAFB?logo=react)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![WatermelonDB](https://img.shields.io/badge/Database-WatermelonDB-00C9A7)](https://nozbe.github.io/WatermelonDB/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

Aplicación móvil nativa para la gestión de tareas y notas con persistencia local reactiva y sincronización asíncrona. Diseñada bajo una arquitectura modular y escalable utilizando React Native y TypeScript.

---

## Resumen Técnico

- **Core Engine**: React Native v0.73 con motor JS Hermes optimizado.
- **Data Layer**: Motor de base de datos relacional WatermelonDB sobre SQLite.
- **State Management**: Gestión de estado global ligera mediante Zustand.
- **UI Architecture**: Componentes funcionales, Context API y Tailwind-inspired styling.
- **Offline-First**: Sistema de detección de red con soporte para operaciones locales en diferido.
- **Release**: Flujo de compilación firmado para Android (APK/AAB).

---

## Características Principales

### Gestión de Productividad
- **Control de Tareas**: Ciclo de vida completo (creación, edición, completitud y eliminación permanente).
- **Anotaciones Técnicas**: Editor de notas integrado por tarea con guardado automático.
- **Persistencia Reactiva**: Actualización instantánea de la interfaz ante cambios en la base de datos local.
- **Sistema de Archivos**: Integración con cámara y galería nativa para adjuntar documentación visual.

### Interfaz y Experiencia
- **Visualización Dinámica**: Galería de adjuntos en cuadrícula reactiva.
- **Tematización**: Soporte nativo para modo claro y oscuro con detección automática del sistema.
- **Filtros Avanzados**: Segmentación por estado y ordenamiento determinístico (A-Z, cronológico, prioridad).
- **Feedback Visual**: Implementación de animaciones nativas (LayoutAnimation), vibraciones hápticas y efectos de partículas.

---

## Stack Tecnológico

| Área | Tecnologías |
|---|---|
| **Framework** | React Native, React 18, TypeScript |
| **Persistencia** | WatermelonDB, SQLite, JSI (Optimized) |
| **Navegación** | React Navigation (Stack, Bottom Tabs) |
| **Estado** | Zustand, React Context API |
| **Multimedia** | React Native Image Picker |
| **Utilidades** | NetInfo, Confetti Cannon, Reanimated-ready |

---

## Estructura del Proyecto

```text
src/
├── components/     # Componentes atómicos y moleculares reutilizables
├── screens/        # Vistas principales de la aplicación (Login, Dashboard, Detail)
├── database/       # Definición de esquemas, modelos y migraciones de WatermelonDB
├── context/        # Proveedores de Autenticación y Temas (Context API)
├── store/          # Definición de stores globales (Zustand)
├── hooks/          # Hooks personalizados para lógica de negocio y observación de BD
├── services/       # Integración con APIs externas y lógica de sincronización
├── theme/          # Sistema de diseño, paletas de colores y tokens visuales
└── assets/         # Recursos estáticos y activos multimedia
```

---

## Arquitectura y Flujo de Datos

La aplicación sigue un patrón de **Arquitectura Limpia** con separación de responsabilidades:

1.  **Capa de Presentación**: React Native con hooks reactivos que observan la base de datos.
2.  **Capa de Negocio**: Hooks personalizados y servicios de sincronización asíncrona.
3.  **Capa de Datos**: Abstracción de base de datos relacional que garantiza tiempos de respuesta constantes independientemente del volumen de datos.

### Sincronización de Datos
El sistema realiza una **sincronización inicial mediante una API REST externa**, integrando los datos remotos en el esquema local de WatermelonDB de forma transparente para el usuario.

---

## Instalación y Desarrollo

### Requisitos Previos
- Node.js ≥ 18
- JDK 17
- Android SDK

### Configuración Local
1.  **Instalar dependencias**:
    ```bash
    npm install
    ```
2.  **Configurar firma de Android**:
    Copie el archivo de ejemplo y complete con sus credenciales reales:
    ```bash
    cp android/gradle.properties.example android/gradle.properties
    ```
    > ⚠️ `gradle.properties` está en `.gitignore` — nunca se sube al repositorio.
3.  **Iniciar Metro Bundler**:
    ```bash
    npm start
    ```
4.  **Lanzar en Android**:
    ```bash
    npx react-native run-android
    ```

### Troubleshooting
- **Limpiar Gradle**: `cd android && ./gradlew clean`
- **Reset Cache**: `npm start -- --reset-cache`

---

## Producción y Release

La aplicación está configurada para generar builds de producción optimizados:

- **Namespace**: `com.taskdashboard`
- **Build System**: Android Gradle con soporte para firma digital.
- **Configuración de Firma**: Variables parametrizadas en `gradle.properties` para prevenir la exposición de secretos.

### Comandos de Compilación
```bash
# Generar APK Firmado
cd android && ./gradlew assembleRelease

# Generar AAB (Google Play Store)
cd android && ./gradlew bundleRelease
```

---

## Seguridad y Mejores Prácticas

- **Manejo de Secretos**: El archivo `keystore` y las credenciales se gestionan a través de variables de entorno locales y no se incluyen en el control de versiones.
- **Persistencia Segura**: Implementación de validaciones de esquema en la base de datos para garantizar la integridad de los datos.
- **Gestión de Permisos**: Uso de `PermissionsAndroid` para el acceso granular a recursos del hardware.

---

## Estado y Futuras Mejoras

- [x] Implementación de Database Reactiva
- [x] Sistema de Autenticación Local
- [x] Gestión de Notas y Adjuntos
- [x] Galería de Tareas con Multimedia
- [ ] Optimización de Sincronización
- [ ] Notificaciones Push
- [x] Configuración de Release Firmada
- [ ] Implementación de Notificaciones Push
- [ ] Persistencia de Sesión con AsyncStorage
- [ ] Sincronización bidireccional (Push/Pull)

---

## Información del Desarrollador

**Juan Jose Santanilla Medina**
*ADSO 3145650 — Análisis y Desarrollo de Software*

---

## Licencia

Este proyecto está bajo la Licencia MIT. Consulte el archivo `LICENSE` para más detalles.