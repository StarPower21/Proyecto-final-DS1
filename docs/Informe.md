
# Informe general del proyecto — WorkBoard

## Información general

| Campo | Información |
|---|---|
| Proyecto | WorkBoard |
| Asignatura | Desarrollo de Software I |
| Programa académico | Ingeniería de Sistemas |
| Universidad | Universidad del Valle |
| Periodo académico | 2026-II |
| Tipo de aplicación | Plataforma web colaborativa de gestión de tareas |

Los integrantes del equipo se encuentran identificados en el [README principal](../README.md).

## 1. Introducción

WorkBoard es una aplicación web colaborativa orientada a la planificación, organización y seguimiento de actividades mediante la metodología Kanban.

El sistema permite administrar proyectos a través de tableros, listas y tarjetas, facilitando la distribución de responsabilidades, el seguimiento del progreso y la colaboración entre los integrantes de un equipo.

El proyecto surge de la necesidad de centralizar la gestión de actividades en una plataforma que permita visualizar el estado del trabajo, establecer prioridades, controlar fechas de entrega y mantener un registro de las operaciones realizadas.

Durante su desarrollo se integraron los requisitos funcionales y no funcionales establecidos, los prototipos de interfaz y las reglas de negocio definidas por el equipo.

## 2. Objetivos

### 2.1. Objetivo general

Desarrollar una plataforma web colaborativa basada en Kanban que permita gestionar actividades y proyectos mediante una arquitectura cliente-servidor, incorporando persistencia de datos, seguridad y control de acceso por roles.

### 2.2. Objetivos específicos

- Implementar un sistema de registro, autenticación y administración de usuarios.
- Permitir la creación y administración de tableros, listas y tarjetas.
- Facilitar la colaboración mediante la asignación de responsabilidades y roles.
- Implementar mecanismos de planificación y seguimiento de actividades.
- Garantizar la aplicación de las reglas de negocio desde el servidor.
- Incorporar herramientas de personalización y accesibilidad.
- Mantener un historial de las operaciones relevantes.
- Preparar la aplicación para su despliegue en un entorno web público.

## 3. Alcance del proyecto

WorkBoard contempla los siguientes módulos funcionales:

| Módulo | Descripción |
|---|---|
| Autenticación | Registro, inicio y cierre de sesión, verificación de correo y recuperación de contraseña. |
| Usuarios | Administración del perfil, contraseña y preferencias. |
| Tableros | Creación, edición, consulta, archivo y restauración de tableros. |
| Miembros | Administración de participantes, invitaciones y roles. |
| Listas | Creación, edición, personalización, ordenamiento, copia, movimiento y control WIP. |
| Tarjetas | Creación, edición, movimiento, copia, asignación y organización de actividades. |
| Colaboración | Responsables, etiquetas, comentarios y listas de verificación. |
| Planificación | Fechas de inicio y vencimiento, recordatorios y seguimiento del cumplimiento. |
| Historial | Registro de operaciones relevantes realizadas sobre los tableros. |
| Accesibilidad | Temas, contraste, tamaño del texto y preferencias visuales. |
| Archivados | Archivo, restauración y purga lógica según los permisos establecidos. |
| Notificaciones | Correos electrónicos y avisos relacionados con la actividad del usuario. |

La aplicación no pretende reproducir la totalidad de las funcionalidades de plataformas comerciales como Trello, sino proporcionar una solución acorde con los requisitos y el alcance académico del proyecto.

## 4. Arquitectura del sistema

WorkBoard utiliza una arquitectura cliente-servidor organizada en tres capas principales:

- Capa de presentación: interfaz web utilizada por los usuarios.
- Capa de lógica de negocio: procesamiento de solicitudes, validaciones y permisos.
- Capa de persistencia: almacenamiento y administración de la información.

### 4.1. Diagrama general de arquitectura

```mermaid
flowchart TD
    U[Usuario] --> F[Frontend - Angular]
    F -->|Solicitudes HTTP / HTTPS| B[Backend - NestJS]
    B --> V[Autenticacion y permisos]
    V --> S[Servicios y reglas de negocio]
    S --> O[TypeORM]
    O --> D[(PostgreSQL - Neon)]
    S --> C[Servicio de correo]
    C --> G[Gmail SMTP - Desarrollo]
    C --> R[Brevo API - Despliegue]
    B -->|Respuestas JSON| F
```

### 4.2. Funcionamiento general

1. El usuario interactúa con la interfaz de WorkBoard.
2. El frontend envía una solicitud a la API REST.
3. El backend verifica la identidad y los permisos del usuario.
4. Se validan los datos y las reglas de negocio correspondientes.
5. Se consulta o modifica la información almacenada en PostgreSQL.
6. El servidor devuelve una respuesta al frontend.
7. La interfaz actualiza la información presentada al usuario.

La separación entre las capas facilita el mantenimiento, las pruebas y la incorporación de futuras funcionalidades.

## 5. Tecnologías utilizadas

| Tecnología | Aplicación dentro del proyecto |
|---|---|
| Angular | Desarrollo de la interfaz web. |
| TypeScript | Lenguaje principal del frontend y backend. |
| HTML | Estructuración de los componentes visuales. |
| CSS | Diseño, personalización y adaptación de la interfaz. |
| Node.js | Entorno de ejecución del servidor. |
| NestJS | Desarrollo de la API REST y lógica de negocio. |
| TypeORM | Comunicación entre el backend y la base de datos. |
| PostgreSQL | Sistema gestor de bases de datos relacional. |
| Neon | Alojamiento de PostgreSQL en la nube. |
| JWT | Identificación y validación de sesiones. |
| bcrypt | Generación y verificación de hashes de contraseñas. |
| Nodemailer | Envío de correos mediante SMTP durante el desarrollo. |
| Brevo | Transporte alternativo de correos mediante HTTPS. |
| Git | Control de versiones. |
| GitHub | Administración del repositorio y colaboración. |
| Render | Plataforma seleccionada para el despliegue web. |

### 5.1. Justificación de las tecnologías

Angular permite organizar la interfaz mediante componentes reutilizables, servicios y mecanismos de estado reactivo.

NestJS facilita la separación de responsabilidades mediante módulos, controladores, servicios y mecanismos de autorización.

PostgreSQL permite representar las relaciones existentes entre usuarios, tableros, miembros, listas y tarjetas, garantizando la integridad de los datos.

Neon proporciona un entorno administrado de PostgreSQL en la nube, mientras que Render permite alojar de manera independiente el frontend y el backend.

La elección de TypeScript para ambas capas facilita la consistencia del desarrollo y la detección de errores relacionados con los tipos de datos.

## 6. Roles y permisos

El sistema contempla tres roles principales dentro de cada tablero.

| Rol | Responsabilidad |
|---|---|
| Administrador | Gestionar el tablero, sus miembros, listas, configuraciones y operaciones administrativas. |
| Miembro | Colaborar mediante las operaciones autorizadas sobre las tarjetas y actividades. |
| Observador | Consultar la información del tablero sin realizar modificaciones. |

Los permisos se verifican desde el backend. Las restricciones visuales del frontend complementan estos controles, pero no sustituyen la autorización del servidor.

## 7. Reglas de negocio

Entre las principales reglas de negocio del sistema se encuentran:

- Cada usuario debe disponer de un correo electrónico único.
- Cada tablero debe conservar al menos un administrador.
- Un usuario solamente puede tener un rol dentro de un mismo tablero.
- Las listas deben respetar sus límites de trabajo en curso, cuando estén establecidos.
- Los responsables de una tarjeta deben pertenecer al tablero correspondiente.
- Las invitaciones pendientes no conceden acceso hasta que sean aceptadas por la cuenta correspondiente.
- Los usuarios únicamente pueden consultar los tableros a los que tienen acceso.
- El límite WIP no puede establecerse por debajo de la cantidad actual de tarjetas activas.
- Las operaciones de archivo deben conservar la información y el historial.
- La purga lógica requiere los permisos y estados correspondientes.
- El historial de actividades debe mantenerse protegido contra modificaciones no autorizadas.

## 8. Seguridad del sistema

WorkBoard incorpora mecanismos orientados a proteger las cuentas, sesiones y recursos de los usuarios.

### 8.1. Protección de cuentas

- Almacenamiento de contraseñas mediante hashes y salt.
- Validación de requisitos mínimos de contraseña.
- Verificación de correo electrónico.
- Recuperación de contraseña mediante enlaces temporales.
- Invalidación de sesiones después de cambiar o recuperar la contraseña.
- Validación adicional mediante códigos de correo, según la configuración del entorno.

### 8.2. Protección de sesiones

- Uso de tokens JWT.
- Validación de sesiones desde el servidor.
- Cierre de sesión y revocación de sesiones.
- Control del tiempo de inactividad.
- Protección de las rutas que requieren autenticación.

### 8.3. Protección de la información

- Validación de solicitudes y datos de entrada.
- Consultas parametrizadas y uso de TypeORM.
- Control de acceso por roles.
- Uso de conexiones protegidas en el entorno de despliegue.
- Configuración de los orígenes permitidos mediante CORS.
- Separación de credenciales mediante variables de entorno.
- Uso de datos ficticios para las pruebas y demostraciones.

Las credenciales reales no deben almacenarse en el repositorio de GitHub.

## 9. Base de datos

El sistema utiliza PostgreSQL como gestor de bases de datos relacional.

La información se organiza mediante entidades relacionadas que representan usuarios, tableros, miembros, listas, tarjetas, etiquetas, responsables, comentarios, listas de verificación, sesiones, invitaciones e historial de actividades.

La evolución del esquema se administra mediante migraciones SQL.

| Migración | Propósito |
|---|---|
| 001 | Personalización del color de las listas. |
| 002 | Planificación y papelera de tableros. |
| 003 | Cumplimiento, lista final y preferencias de correo. |
| 004 | Verificación de cuentas, sesiones y notificaciones. |
| 005 | Perfil, recuperación de contraseña e invitaciones. |
| 006 | Control de acceso reciente y administración de archivados. |
| 007 | Retención automática de listas y tarjetas archivadas. |

Las siete migraciones fueron aplicadas y verificadas en el entorno de pruebas Testing A5.

Para el despliegue definitivo será necesario preparar una base de demostración independiente con el esquema correspondiente, permisos adecuados y datos ficticios.

## 10. Metodología de desarrollo

El proyecto fue organizado mediante paquetes de trabajo definidos en la estructura de desglose del trabajo (EDT).

El desarrollo se realizó de manera incremental, permitiendo incorporar funcionalidades, revisar los resultados obtenidos y corregir problemas durante las diferentes etapas.

Las principales actividades fueron:

1. Definición del alcance y requisitos.
2. Planificación de actividades.
3. Elaboración de diagramas y prototipos.
4. Desarrollo del frontend.
5. Desarrollo del backend.
6. Integración con la base de datos.
7. Implementación de reglas de negocio y seguridad.
8. Corrección de errores.
9. Ejecución de pruebas.
10. Preparación de la documentación y del despliegue.

GitHub se utilizó como plataforma de colaboración y control de versiones. La integración definitiva del código se realiza mediante ramas de trabajo y Pull Requests hacia la rama principal.

## 11. Estructura del repositorio

```text
Proyecto-final-DS1/
│
├── backend/
│   ├── docs/
│   ├── sql/
│   ├── src/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── docs/
│   ├── src/
│   ├── configurar-api.cjs
│   └── package.json
│
├── docs/
│   ├── Informe.md
│   ├── correccion.md
│   ├── DESPLIEGUE.md
│   └── PRUEBAS.md
│
├── scripts/
├── .gitignore
└── README.md
```

La documentación se encuentra distribuida según la responsabilidad de cada componente.

- La carpeta `docs/` contiene la documentación general del sistema.
- La carpeta `backend/docs/` contiene la documentación técnica del servidor.
- La carpeta `frontend/docs/` contiene la documentación técnica de la interfaz.
- La carpeta `scripts/` contiene herramientas de comprobación y migración.

## 12. Pruebas y resultados

Durante la integración se realizaron compilaciones, comprobaciones aisladas de funcionalidades y revisiones de las dependencias del proyecto.

### 12.1. Resultados obtenidos

| Comprobación | Resultado |
|---|---|
| Compilación del backend | Satisfactoria |
| Compilación del frontend | Satisfactoria |
| Comprobaciones de cuentas e invitaciones | 17 de 17 |
| Comprobaciones de acceso y archivados | 16 de 16 |
| Comprobaciones de retención automática | 6 de 6 |
| Comprobaciones del transporte de correo | 7 de 7 |
| Total de comprobaciones aisladas | 46 de 46 |
| Migraciones en Testing A5 | 7 de 7 |
| Vulnerabilidades de producción del backend | 0 reportadas |
| Vulnerabilidades de producción del frontend | 0 reportadas |

Los resultados corresponden a las comprobaciones ejecutadas durante el desarrollo y la integración del proyecto, con fecha de corte del 10 de diciembre de 2026.

La compilación del frontend presentó una advertencia no bloqueante relacionada con el presupuesto de tamaño del archivo de estilos de accesibilidad.

Las comprobaciones aisladas no sustituyen las pruebas completas de integración, rendimiento, seguridad y aceptación del sistema.

Los procedimientos y resultados detallados se encuentran en [PRUEBAS.md](PRUEBAS.md).

## 13. Despliegue del sistema

Para la publicación de WorkBoard se seleccionó una arquitectura de alojamiento distribuida.

```mermaid
flowchart LR
    U[Usuario] -->|HTTPS| F[Render - Frontend]
    F -->|API REST / HTTPS| B[Render - Backend]
    B -->|Conexion protegida| D[(Neon - PostgreSQL)]
    B -->|API HTTPS| C[Brevo - Correo]
```

| Componente | Servicio seleccionado |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Base de datos | Neon PostgreSQL |
| Correo electrónico | Brevo API |
| Repositorio | GitHub |
| Rama de despliegue | main |

La aplicación está preparada para configurar los servicios mediante variables de entorno, sin almacenar credenciales directamente en el código fuente.

El procedimiento completo se encuentra en [DESPLIEGUE.md](DESPLIEGUE.md).

La publicación definitiva y la validación de los servicios externos se encuentran pendientes al momento de elaborar este informe.

## 14. Limitaciones y consideraciones

- El alojamiento gratuito puede suspender el backend durante periodos de inactividad.
- Los procesos programados dependen de la disponibilidad del servidor.
- El envío real de correos mediante Brevo requiere configuración y validación.
- Las notificaciones del dispositivo no equivalen a notificaciones push permanentes con la aplicación cerrada.
- Las funcionalidades de adjuntos, recurrencia y autenticación mediante proveedores externos no forman parte de esta versión.
- Las pruebas de aceptación y rendimiento deben completarse antes de considerar finalizada la entrega.

## 15. Documentación complementaria

- [README principal](../README.md)
- [Registro general de correcciones](correccion.md)
- [Guía de despliegue](DESPLIEGUE.md)
- [Pruebas y validaciones](PRUEBAS.md)
- [Informe técnico del backend](../backend/docs/Informe.md)
- [Correcciones del backend](../backend/docs/correccion.md)
- [Informe técnico del frontend](../frontend/docs/Informe.md)
- [Correcciones del frontend](../frontend/docs/correccion.md)

## 16. Conclusiones

El desarrollo de WorkBoard permitió aplicar los conocimientos adquiridos durante la asignatura Desarrollo de Software I mediante la construcción de una aplicación web colaborativa.

La integración del frontend, backend y base de datos permitió establecer una arquitectura organizada, incorporando funcionalidades de gestión de tareas, colaboración, planificación y seguridad.

Las pruebas realizadas durante el desarrollo permitieron identificar y corregir diferentes problemas relacionados con la autenticación, los permisos, la persistencia de datos y el funcionamiento de la interfaz.

La aplicación constituye una solución funcional orientada a la administración de actividades mediante Kanban, cuya entrega definitiva requiere completar el despliegue público y las pruebas de aceptación correspondientes.

## 17. Referencias

- [Angular](https://angular.dev/)
- [NestJS](https://docs.nestjs.com/)
- [TypeORM](https://typeorm.io/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [Neon](https://neon.com/docs/)
- [Render](https://render.com/docs)
- [Brevo](https://developers.brevo.com/)
- [GitHub](https://docs.github.com/)
- Documento de requisitos del proyecto WorkBoard.
- Estructura de desglose del trabajo (EDT).
