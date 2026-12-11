
# WorkBoard

### Plataforma colaborativa de gestión de proyectos mediante Kanban

**Universidad del Valle — Ingeniería de Sistemas**

**Desarrollo de Software I — 2026-II**

![Angular](https://img.shields.io/badge/Angular-21-DD0031?logo=angular)
![NestJS](https://img.shields.io/badge/NestJS-Backend-E0234E?logo=nestjs)
![TypeScript](https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?logo=nodedotjs)

---

## Integrantes

| Nombre completo | Código | Correo institucional |
|---|:---:|---|
| Jose David Jaramillo | 202459558 | jose.david.jaramillo@correounivalle.edu.co |
| Dayan Stefany Marulanda Pulido | 202477427 | dayan.marulanda@correounivalle.edu.co |
| Sebastián Cucalón Astorquiza | 202477344 | sebastian.cucalon@correounivalle.edu.co |
| Jhon Fabricio Hurtado Marin | 202459472 | hurtado.jhoan@correounivalle.edu.co |

## Tabla de contenido

- [Descripción](#descripción)
- [Objetivos](#objetivos)
- [Funcionalidades](#funcionalidades)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Arquitectura](#arquitectura)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Roles y permisos](#roles-y-permisos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Configuración del correo](#configuración-del-correo)
- [Base de datos](#base-de-datos)
- [Seguridad](#seguridad)
- [Pruebas y validaciones](#pruebas-y-validaciones)
- [Despliegue](#despliegue)
- [Estado de publicación](#estado-de-publicación)
- [Documentación](#documentación)
- [Control de versiones](#control-de-versiones)
- [Estado del proyecto](#estado-del-proyecto)
- [Limitaciones](#limitaciones)
- [Referencias](#referencias)

---

## Descripción

WorkBoard es una aplicación web colaborativa orientada a la planificación, organización y seguimiento de actividades mediante la metodología Kanban.

La plataforma permite administrar proyectos mediante tableros, listas y tarjetas, facilitando la asignación de responsabilidades, el seguimiento del progreso y la colaboración entre los integrantes de un equipo.

El sistema incorpora mecanismos de autenticación, autorización mediante roles, planificación de actividades, control del trabajo en curso, historial de operaciones, personalización y accesibilidad.

El proyecto fue desarrollado en el marco de la asignatura Desarrollo de Software I del programa de Ingeniería de Sistemas de la Universidad del Valle.

## Objetivos

### Objetivo general

Desarrollar una plataforma web colaborativa que permita gestionar proyectos y actividades mediante Kanban, utilizando una arquitectura cliente-servidor con persistencia de datos y mecanismos de seguridad.

### Objetivos específicos

- Facilitar la organización de actividades mediante tableros, listas y tarjetas.
- Permitir la colaboración entre usuarios mediante roles y permisos.
- Incorporar herramientas de planificación y seguimiento.
- Garantizar el cumplimiento de las reglas de negocio desde el servidor.
- Mantener un historial de las operaciones relevantes.
- Proporcionar opciones de personalización y accesibilidad.
- Publicar la aplicación mediante una infraestructura web accesible.

## Funcionalidades

| Módulo | Funcionalidades |
|---|---|
| Autenticación | Registro, inicio de sesión, verificación de correo, recuperación de contraseña y cierre de sesión. |
| Usuarios | Administración del perfil, nombres, apellidos, contraseña y preferencias. |
| Tableros | Creación, edición, archivo, restauración y papelera. |
| Miembros | Invitaciones, administración de participantes y asignación de roles. |
| Listas | Creación, edición, colores, ordenamiento, copia, movimiento, archivo y restauración. |
| Tarjetas | Creación, edición, movimiento, copia, asignación y archivo. |
| Kanban | Organización de actividades mediante listas y arrastrar y soltar. |
| WIP | Configuración y validación de límites de trabajo en curso. |
| Etiquetas | Clasificación de actividades mediante colores y categorías. |
| Responsables | Asignación de miembros a tarjetas. |
| Checklists | Creación y seguimiento de subtareas. |
| Comentarios | Comunicación relacionada con las actividades. |
| Planificación | Fechas de inicio, vencimiento y recordatorios. |
| Cumplimiento | Seguimiento manual y automático del estado de las actividades. |
| Filtros | Búsqueda y clasificación de tarjetas. |
| Historial | Consulta de operaciones relevantes del tablero. |
| Archivados | Restauración y purga lógica de listas y tarjetas. |
| Retención | Purga lógica automática opcional después de 30 días. |
| Accesibilidad | Temas, contraste, tamaño del texto, espaciado y reducción de movimiento. |
| Notificaciones | Avisos internos, notificaciones del navegador y correo electrónico. |

## Tecnologías utilizadas

La justificación de las tecnologías seleccionadas se encuentra en la sección 5.1 del [informe general](docs/Informe.md).

### Frontend

- Angular 21.
- TypeScript.
- HTML.
- CSS.
- Angular Signals.
- Angular Router.
- Angular Forms.
- HttpClient.
- RxJS.

### Backend

- Node.js.
- NestJS.
- TypeScript.
- TypeORM.
- bcryptjs.
- JSON Web Token (JWT).
- class-validator.
- class-transformer.
- Nodemailer.
- Brevo API.

### Base de datos

- PostgreSQL.
- Neon.
- Migraciones SQL.

### Desarrollo y despliegue

- Git.
- GitHub.
- npm.
- Visual Studio Code.
- Render.

## Arquitectura

WorkBoard utiliza una arquitectura cliente-servidor organizada en tres capas principales:

1. **Presentación:** interfaz web desarrollada mediante Angular.
2. **Lógica de negocio:** API REST desarrollada mediante NestJS.
3. **Persistencia:** base de datos relacional PostgreSQL.

```mermaid
flowchart TD
    U[Usuario] --> F[Frontend - Angular]
    F -->|API REST / JSON| B[Backend - NestJS]
    B --> A[Autenticacion y permisos]
    A --> S[Servicios y reglas de negocio]
    S --> O[TypeORM]
    O --> D[(PostgreSQL - Neon)]
    S --> C[Transporte de correo]
    C --> G[Gmail SMTP]
    C --> R[Brevo API HTTPS]
```

La separación de responsabilidades facilita el mantenimiento, las pruebas, la seguridad y la evolución de la aplicación.

## Estructura del repositorio

```text
Proyecto-final-DS1/
│
├── backend/
│   ├── docs/
│   │   ├── Informe.md
│   │   └── correccion.md
│   ├── sql/
│   ├── src/
│   │   ├── auth/
│   │   ├── common/
│   │   ├── database/
│   │   ├── usuarios/
│   │   ├── tableros/
│   │   ├── miembros/
│   │   ├── listas/
│   │   ├── tarjetas/
│   │   ├── etiquetas/
│   │   ├── historial/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── docs/
│   │   ├── Informe.md
│   │   └── correccion.md
│   ├── src/
│   │   └── app/
│   │       ├── core/
│   │       ├── features/
│   │       └── shared/
│   ├── configurar-api.cjs
│   ├── angular.json
│   ├── package.json
│   └── package-lock.json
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

La estructura representa los principales componentes del proyecto.

## Roles y permisos

WorkBoard contempla tres roles dentro de cada tablero.

| Operación | Administrador | Miembro | Observador |
|---|:---:|:---:|:---:|
| Consultar tablero autorizado | Sí | Sí | Sí |
| Consultar tarjetas | Sí | Sí | Sí |
| Crear y editar tarjetas | Sí | Sí | No |
| Mover tarjetas | Sí | Sí | No |
| Archivar y restaurar tarjetas | Sí | Sí | No |
| Gestionar listas | Sí | No | No |
| Configurar límites WIP | Sí | No | No |
| Administrar miembros | Sí | No | No |
| Modificar roles | Sí | No | No |
| Configurar el tablero | Sí | No | No |
| Purgar elementos archivados | Sí | No | No |

Las operaciones también se encuentran sujetas al estado del recurso y a las reglas de negocio correspondientes.

Los permisos se verifican desde el backend. Las restricciones visuales del frontend no sustituyen la autorización del servidor.

## Instalación y ejecución

### 1. Requisitos previos

- Git.
- Node.js.
- npm.
- PostgreSQL o una instancia de Neon.
- Visual Studio Code u otro editor de código.

Durante el desarrollo se utilizaron Node.js 26.14.0 y npm 11.21.3.

Se debe utilizar una versión compatible con las dependencias del proyecto.

### 2. Clonar el repositorio

```bash
git clone https://github.com/StarPower21/Proyecto-final-DS1.git
```

Ingresar al directorio:

```bash
cd Proyecto-final-DS1
```

Seleccionar la rama principal:

```bash
git switch main
git pull origin main
```

### 3. Instalar las dependencias

Desde la raíz del proyecto:

```powershell
npm.cmd --prefix backend ci --include=dev
npm.cmd --prefix frontend ci --include=dev
```

En otros sistemas operativos puede utilizarse npm en lugar de npm.cmd.

### 4. Configurar las variables de entorno

Utilizar la plantilla:

[backend/.env.example](backend/.env.example)

Si todavía no existe un archivo .env, crearlo desde PowerShell:

```powershell
if (-not (Test-Path backend/.env)) {
    Copy-Item backend/.env.example backend/.env
}
```

Completar las variables correspondientes a PostgreSQL, JWT y los servicios que se utilizarán.

Ejemplo de configuración inicial:

```dotenv
PORT=3000

DB_HOST=
DB_PORT=5432
DB_USER=
DB_PASSWORD=
DB_NAME=workboard_bd
DB_SYNC=false
DB_SSL=true

JWT_SECRET=
CORS_ORIGINS=http://localhost:4200

MAIL_ENABLED=false
AUTH_REQUIRE_EMAIL_CODE=false
ARCHIVE_AUTO_PURGE=false
```

Los valores vacíos deben completarse con la configuración privada del entorno correspondiente.

La configuración anterior está orientada exclusivamente al desarrollo local inicial sin correo electrónico.

Para un entorno publicado se debe configurar el proveedor de correo y mantener habilitada la verificación de acceso.

No reemplazar un archivo .env existente que ya se encuentre configurado.

No subir credenciales reales al repositorio.

### 5. Preparar la base de datos

La base de datos debe contener el esquema inicial de WorkBoard y las migraciones correspondientes a la versión utilizada.

Las migraciones incrementales no deben ejecutarse directamente sobre una base completamente vacía.

Consultar la [guía de despliegue](docs/DESPLIEGUE.md) para preparar el esquema y configurar los permisos del usuario de aplicación.

### 6. Ejecutar el backend

Desde la raíz del proyecto:

```powershell
npm.cmd --prefix backend run start:dev
```

Dirección local:

http://localhost:3000

### 7. Ejecutar el frontend

Abrir otra terminal desde la raíz del proyecto:

```powershell
npm.cmd --prefix frontend start
```

Dirección local:

http://localhost:4200

### 8. Compilar el proyecto

```powershell
npm.cmd --prefix backend run build
npm.cmd --prefix frontend run build
```

Ambos componentes deben compilar correctamente antes de integrar nuevas modificaciones.

## Configuración del correo

WorkBoard admite dos proveedores de correo electrónico.

| Entorno | Proveedor | Protocolo |
|---|---|---|
| Desarrollo local | Gmail mediante Nodemailer | SMTP |
| Despliegue en Render | Brevo API | HTTPS |

### Desarrollo local

Configurar en el archivo privado backend/.env:

```dotenv
MAIL_ENABLED=true
MAIL_PROVIDER=smtp
MAIL_USER=
MAIL_APP_PASSWORD=
MAIL_ALLOWED_RECIPIENTS=
MAIL_ALLOW_ALL=false
MAIL_APP_URL=http://localhost:4200
AUTH_REQUIRE_EMAIL_CODE=true
```

La contraseña de aplicación de Gmail debe obtenerse desde la configuración de seguridad de la cuenta emisora.

### Despliegue

Configurar las variables directamente en Render:

```dotenv
MAIL_ENABLED=true
MAIL_PROVIDER=brevo
MAIL_USER=
BREVO_API_KEY=
MAIL_ALLOWED_RECIPIENTS=
MAIL_ALLOW_ALL=false
MAIL_APP_URL=
AUTH_REQUIRE_EMAIL_CODE=true
```

Los destinatarios deben corresponder a buzones controlados y autorizados.

La dirección MAIL_APP_URL debe contener la URL HTTPS real del frontend publicado.

Las funcionalidades asociadas al correo incluyen:

- Verificación de cuentas.
- Códigos de acceso.
- Recuperación de contraseña.
- Invitaciones.
- Recordatorios.
- Notificaciones de cumplimiento.

La conexión SMTP local fue comprobada satisfactoriamente. El transporte mediante Brevo superó las comprobaciones aisladas y fue validado con la recepción real de correos en la aplicación publicada.

Consultar [DESPLIEGUE.md](docs/DESPLIEGUE.md) para obtener las instrucciones completas.

## Base de datos

WorkBoard utiliza PostgreSQL como sistema gestor de bases de datos relacional.

Las principales entidades representan:

- Usuarios.
- Tableros.
- Miembros.
- Listas.
- Tarjetas.
- Responsables.
- Etiquetas.
- Comentarios.
- Checklists.
- Historial.
- Sesiones.
- Invitaciones.

### Migraciones SQL

Las migraciones se encuentran en el directorio backend/sql/.

| Migración | Descripción |
|---|---|
| 001 | Personalización de listas. |
| 002 | Planificación y papelera. |
| 003 | Cumplimiento y lista final. |
| 004 | Cuentas, sesiones y notificaciones. |
| 005 | Perfil, recuperación e invitaciones. |
| 006 | Acceso reciente y archivados. |
| 007 | Retención automática. |

Las siete migraciones fueron verificadas en Testing A5.

La base de demostración cuenta con el esquema actualizado y permisos restringidos.

Los scripts específicos de Testing A5 no deben ejecutarse directamente sobre otros entornos sin revisar su configuración.

## Seguridad

El sistema incorpora los siguientes mecanismos:

- Almacenamiento de contraseñas mediante hashes y salt utilizando bcryptjs.
- Validación de requisitos de contraseña.
- Autenticación mediante JWT.
- Administración y revocación de sesiones.
- Control de inactividad.
- Verificación de acceso mediante códigos de correo.
- Recuperación de contraseña mediante enlaces temporales.
- Validación de permisos desde el backend.
- Protección de los tableros privados.
- Validación de datos mediante DTO.
- Configuración de orígenes autorizados mediante CORS.
- Protección del historial.
- Variables de entorno para credenciales privadas.

### Consideraciones

- La sesión expira después de 30 minutos sin solicitudes autenticadas.
- La verificación adicional de acceso contempla el primer inicio de sesión y una nueva confirmación después de 30 días sin acceso exitoso o después de modificar la contraseña.
- Las invitaciones pendientes no conceden acceso hasta completar el registro, la verificación y la aceptación correspondiente.
- La purga de elementos archivados es lógica y conserva los registros necesarios para mantener la trazabilidad.
- La retención automática se encuentra desactivada por defecto.
- No almacenar contraseñas, tokens ni claves API en GitHub.
- No utilizar las credenciales del propietario de PostgreSQL como usuario habitual de la aplicación.
- Utilizar datos ficticios para las demostraciones.

## Pruebas y validaciones

Durante la integración del proyecto se realizaron las siguientes comprobaciones.

| Categoría | Resultado |
|---|:---:|
| Cuentas, contraseñas e invitaciones | 17/17 |
| Acceso, permisos y archivados | 16/16 |
| Retención automática | 6/6 |
| Transporte de correo | 7/7 |
| **Total de comprobaciones aisladas** | **46/46** |

### Ejecutar las comprobaciones

Desde la raíz del repositorio:

```powershell
node scripts/verificar-a8.cjs
node scripts/verificar-a9.cjs
node scripts/verificar-retencion.cjs
node scripts/verificar-correo-render.cjs
```

### Auditoría de dependencias

```powershell
npm.cmd --prefix backend audit --omit=dev
npm.cmd --prefix frontend audit --omit=dev
```

### Resultados registrados

| Comprobación | Estado |
|---|---|
| Compilación del backend | Satisfactoria |
| Compilación del frontend | Satisfactoria con advertencia |
| Comprobaciones aisladas | 46 de 46 satisfactorias |
| Migraciones en Testing A5 | 7 de 7 aplicadas |
| Vulnerabilidades de producción del backend | 0 reportadas |
| Vulnerabilidades de producción del frontend | 0 reportadas |
| Correo SMTP local | Comprobado |
| Correo real mediante Brevo | Comprobado en la aplicación publicada |
| Pruebas de aceptación | Completadas |

Las compilaciones, auditorías y comprobaciones aisladas corresponden al 10 de diciembre de 2026. La validación del correo real y las pruebas de aceptación se realizaron sobre la aplicación publicada.

La compilación del frontend presenta una advertencia no bloqueante relacionada con el tamaño de los estilos de accesibilidad.

Las comprobaciones aisladas no equivalen a una cobertura completa del código ni sustituyen las pruebas de aceptación.

Consultar el [informe de pruebas](docs/PRUEBAS.md) para conocer los procedimientos y resultados.

## Despliegue

La arquitectura seleccionada para la publicación de WorkBoard utiliza los siguientes servicios:

| Componente | Plataforma |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Base de datos | Neon PostgreSQL |
| Correo | Brevo API |
| Repositorio | GitHub |
| Rama de despliegue | main |

```mermaid
flowchart LR
    U[Usuario] -->|HTTPS| F[Render - Angular]
    F -->|API REST| B[Render - NestJS]
    B --> D[(Neon PostgreSQL)]
    B -->|HTTPS| C[Brevo API]
```

## Estado de publicación

### Aplicación publicada

**Acceder a WorkBoard:** https://workboard-web-qw0x.onrender.com

| Servicio | Dirección | Uso |
|---|---|---|
| Aplicación web (Angular) | https://workboard-web-qw0x.onrender.com | Dirección para usar la aplicación desde el navegador. |
| API REST (NestJS) | https://proyecto-final-ds1.onrender.com | Servicio consumido por la aplicación web. No está diseñado para abrirse directamente en el navegador. |

El backend utiliza el plan gratuito de Render. Después de un periodo de inactividad, la primera carga puede tardar cerca de un minuto.

La configuración completa se encuentra en:

**[Guía de despliegue de WorkBoard](docs/DESPLIEGUE.md)**

El alojamiento gratuito puede suspender el backend durante periodos de inactividad. Los procesos programados y recordatorios dependen de la disponibilidad del servidor.

## Documentación

La documentación se encuentra organizada según las responsabilidades de cada componente.

### Documentación general

| Documento | Descripción |
|---|---|
| [Informe general](docs/Informe.md) | Objetivos, arquitectura, funcionalidades y alcance. |
| [Informe de correcciones](docs/correccion.md) | Registro general de ajustes y mejoras. |
| [Guía de despliegue](docs/DESPLIEGUE.md) | Configuración de Render, Neon y Brevo. |
| [Informe de pruebas](docs/PRUEBAS.md) | Resultados y matriz de aceptación. |

### Documentación del backend

| Documento | Descripción |
|---|---|
| [Informe técnico](backend/docs/Informe.md) | Arquitectura, módulos, API REST y persistencia. |
| [Informe de correcciones](backend/docs/correccion.md) | Ajustes de seguridad, servicios y base de datos. |

### Documentación del frontend

| Documento | Descripción |
|---|---|
| [Informe técnico](frontend/docs/Informe.md) | Componentes, navegación, estado e interfaz. |
| [Informe de correcciones](frontend/docs/correccion.md) | Ajustes visuales, funcionales y de accesibilidad. |

### Configuración

- [Plantilla de variables de entorno](backend/.env.example).

## Control de versiones

El proyecto utiliza Git y GitHub para administrar las modificaciones y facilitar el trabajo colaborativo.

La rama main está destinada a la integración de la versión que será desplegada.

Las modificaciones deben realizarse mediante ramas de trabajo y Pull Requests.

### Flujo de trabajo

1. Actualizar las referencias del repositorio.
2. Trabajar sobre una rama independiente.
3. Implementar las modificaciones.
4. Ejecutar compilaciones y pruebas.
5. Crear un commit descriptivo.
6. Subir los cambios a GitHub.
7. Crear un Pull Request hacia main.
8. Revisar e integrar los cambios.

```mermaid
flowchart LR
    A[Rama de trabajo] --> B[Desarrollo]
    B --> C[Pruebas]
    C --> D[Commit y push]
    D --> E[Pull Request]
    E --> F[Revision]
    F --> G[main]
    G --> H[Despliegue]
```

No se deben incluir archivos .env, contraseñas, tokens, claves API ni datos personales innecesarios en los commits.

## Estado del proyecto

- [x] Implementación del frontend.
- [x] Implementación del backend.
- [x] Integración local con PostgreSQL.
- [x] Migraciones verificadas en Testing A5.
- [x] Implementación de autenticación y roles.
- [x] Implementación de funcionalidades Kanban.
- [x] Incorporación de personalización y accesibilidad.
- [x] Integración local de correo.
- [x] Adaptación del correo para despliegue.
- [x] Compilación del frontend y backend.
- [x] Ejecución de 46 comprobaciones aisladas.
- [x] Preparación de la documentación técnica.
- [x] Integración definitiva en main.
- [x] Preparación de la base de demostración.
- [x] Carga de datos ficticios.
- [x] Configuración y validación real de Brevo.
- [x] Despliegue del backend.
- [x] Despliegue del frontend.
- [x] Pruebas funcionales y de seguridad.
- [x] Pruebas de rendimiento y compatibilidad.
- [ ] Aceptación definitiva del proyecto.

## Limitaciones

La versión actual está orientada al alcance académico establecido para WorkBoard.

Las funcionalidades de archivos adjuntos, actividades recurrentes, autenticación mediante proveedores externos y notificaciones Web Push permanentes no forman parte de esta versión.

La disponibilidad y el rendimiento del entorno desplegado dependen de los servicios de alojamiento seleccionados.

## Referencias

- [Angular](https://angular.dev/)
- [NestJS](https://docs.nestjs.com/)
- [TypeScript](https://www.typescriptlang.org/)
- [TypeORM](https://typeorm.io/)
- [PostgreSQL](https://www.postgresql.org/)
- [Neon](https://neon.com/)
- [Render](https://render.com/)
- [Brevo](https://developers.brevo.com/)
- [GitHub](https://docs.github.com/)

---

**WorkBoard — Universidad del Valle**

Proyecto académico de Desarrollo de Software I.

Ingeniería de Sistemas — 2026-II.
