
# Informe técnico del backend — WorkBoard

## Información general

| Campo | Información |
|---|---|
| Proyecto | WorkBoard |
| Asignatura | Desarrollo de Software I |
| Programa académico | Ingeniería de Sistemas |
| Universidad | Universidad del Valle |
| Periodo académico | 2026-II |
| Componente | Backend |
| Arquitectura | API REST |
| Lenguaje | TypeScript |
| Framework | NestJS |
| Base de datos | PostgreSQL |

Los integrantes del equipo se encuentran identificados en el [README principal](../../README.md).

## 1. Introducción

El backend de WorkBoard constituye la capa encargada de procesar las solicitudes realizadas desde el frontend, administrar la información almacenada en PostgreSQL y garantizar el cumplimiento de las reglas de negocio.

Su implementación se realizó utilizando NestJS y TypeScript, mediante una arquitectura modular que permite separar las responsabilidades del sistema y facilitar su mantenimiento.

El servidor proporciona una API REST que permite gestionar usuarios, autenticación, tableros, miembros, listas, tarjetas, etiquetas e historial de actividades.

Además, incorpora mecanismos de seguridad, validación de datos, planificación, administración de sesiones y envío de correos electrónicos.

## 2. Objetivos

### 2.1. Objetivo general

Implementar una API REST segura y modular que permita administrar la lógica de negocio, la persistencia de datos y las operaciones requeridas por WorkBoard.

### 2.2. Objetivos específicos

- Establecer la comunicación entre Angular y PostgreSQL.
- Implementar mecanismos de autenticación y autorización.
- Validar los datos recibidos desde el frontend.
- Administrar las entidades y relaciones del sistema.
- Garantizar el cumplimiento de las reglas de negocio.
- Proteger la información de los usuarios.
- Incorporar servicios de correo electrónico.
- Facilitar el mantenimiento y despliegue del servidor.

## 3. Tecnologías utilizadas

| Tecnología | Responsabilidad |
|---|---|
| Node.js | Entorno de ejecución del servidor. |
| TypeScript | Lenguaje de programación. |
| NestJS | Framework para el desarrollo de la API REST. |
| TypeORM | Administración de entidades y acceso a PostgreSQL. |
| PostgreSQL | Persistencia de información. |
| Neon | Alojamiento de la base de datos. |
| pg | Controlador de conexión con PostgreSQL. |
| bcryptjs | Generación y verificación de hashes de contraseñas. |
| jsonwebtoken | Generación y validación de JWT. |
| class-validator | Validación de datos recibidos. |
| class-transformer | Transformación de datos y objetos. |
| Nodemailer | Transporte de correo mediante SMTP. |
| Brevo API | Transporte de correo mediante HTTPS. |
| npm | Administración de dependencias. |

## 4. Arquitectura del backend

El backend utiliza una arquitectura modular organizada mediante controladores, servicios, entidades y componentes compartidos.

### 4.1. Diagrama de arquitectura

```mermaid
flowchart TD
    F[Frontend Angular] --> C[Controladores REST]
    C --> G[Guardias de autenticacion]
    G --> V[Validacion de datos DTO]
    V --> S[Servicios]
    S --> P[Validacion de permisos]
    P --> R[Reglas de negocio]
    R --> O[TypeORM y consultas SQL]
    O --> D[(PostgreSQL)]
    S --> N[Servicios de correo]
    N --> SMTP[Gmail SMTP]
    N --> API[Brevo HTTPS]
    S --> H[Historial de actividades]
    H --> D
```

El diagrama representa de manera conceptual las responsabilidades de los componentes. El orden concreto de ejecución depende del ciclo de procesamiento de solicitudes de NestJS.

### 4.2. Capas del backend

| Capa | Responsabilidad |
|---|---|
| Controladores | Recibir solicitudes HTTP y dirigirlas al servicio correspondiente. |
| DTO | Definir y validar la estructura de los datos recibidos. |
| Guardias | Verificar la autenticación de las solicitudes. |
| Servicios | Ejecutar operaciones y reglas de negocio. |
| Entidades | Representar la estructura persistente del sistema. |
| Persistencia | Ejecutar consultas y transacciones en PostgreSQL. |
| Componentes comunes | Centralizar permisos, correo y funcionalidades compartidas. |

Esta separación permite modificar una parte del sistema sin afectar innecesariamente las demás.

## 5. Estructura del backend

```text
backend/
│
├── docs/
│   ├── Informe.md
│   └── correccion.md
│
├── sql/
│
├── src/
│   ├── auth/
│   ├── common/
│   ├── database/
│   ├── usuarios/
│   ├── tableros/
│   ├── miembros/
│   ├── listas/
│   ├── tarjetas/
│   ├── etiquetas/
│   ├── historial/
│   ├── app.module.ts
│   └── main.ts
│
├── .env.example
├── package.json
├── package-lock.json
├── nest-cli.json
└── tsconfig.json
```

La estructura anterior presenta los componentes principales del servidor.

El archivo `app.module.ts` integra los módulos requeridos por la aplicación.

El archivo `main.ts` configura el arranque de NestJS, las validaciones globales, los orígenes autorizados y el puerto utilizado por el servidor.

## 6. Módulos del sistema

### 6.1. Módulo de autenticación

Ubicación:

```text
src/auth/
```

Responsabilidades:

- Inicio y cierre de sesión.
- Generación de tokens JWT.
- Validación de solicitudes autenticadas.
- Verificación mediante códigos de correo.
- Recuperación de contraseña.
- Administración de sesiones.
- Gestión de invitaciones pendientes.

Archivos principales:

| Archivo | Responsabilidad |
|---|---|
| auth.module.ts | Configuración del módulo. |
| auth.controller.ts | Endpoints de autenticación y cuentas. |
| auth.service.ts | Lógica de autenticación y sesiones. |
| auth.guard.ts | Protección de solicitudes. |
| auth.types.ts | Tipos asociados a la autenticación. |
| cuentas-a8.ts | Operaciones de recuperación e invitaciones. |
| publico.decorator.ts | Identificación de rutas públicas. |
| usuario-actual.decorator.ts | Obtención del usuario autenticado. |

### 6.2. Módulo de usuarios

Ubicación:

```text
src/usuarios/
```

Responsabilidades:

- Registro de usuarios.
- Validación de correos electrónicos.
- Validación de contraseñas.
- Administración de la información persistente de las cuentas.
- Protección de credenciales.

La administración del perfil también se encuentra integrada mediante operaciones expuestas por el controlador de tableros.

El registro es una operación pública. No se proporciona un listado público general de usuarios que exponga sus correos electrónicos.

### 6.3. Módulo de tableros

Ubicación:

```text
src/tableros/
```

Responsabilidades:

- Creación y consulta de tableros.
- Modificación del nombre.
- Archivo y restauración.
- Administración de la papelera.
- Configuración de la lista final.
- Consulta de tarjetas archivadas.
- Operaciones de archivo, restauración y purga.
- Obtención de información y configuración del perfil.

El módulo coordina operaciones relacionadas con diferentes entidades del tablero y verifica los permisos correspondientes.

### 6.4. Módulo de miembros

Ubicación:

```text
src/miembros/
```

Responsabilidades:

- Consulta de participantes.
- Incorporación de usuarios registrados.
- Modificación de roles.
- Eliminación de miembros.
- Validación de permisos administrativos.

Las invitaciones pendientes dirigidas a usuarios no registrados se complementan mediante el módulo de autenticación.

### 6.5. Módulo de listas

Ubicación:

```text
src/listas/
```

Responsabilidades:

- Creación y modificación de listas.
- Personalización de colores.
- Reordenamiento.
- Configuración del límite WIP.
- Copia de listas.
- Movimiento de tarjetas entre listas.
- Ordenamiento de tarjetas.
- Archivo y restauración.

### 6.6. Módulo de tarjetas

Ubicación:

```text
src/tarjetas/
```

Responsabilidades:

- Creación y consulta de tarjetas.
- Modificación de información.
- Movimiento y reordenamiento.
- Asignación de responsables.
- Administración de etiquetas.
- Fechas de inicio y vencimiento.
- Seguimiento del cumplimiento.
- Comentarios.
- Listas de verificación.
- Copia de tarjetas.

El archivo `tarjeta.mapper.ts` permite transformar la información de las tarjetas para construir las respuestas correspondientes.

### 6.7. Módulo de etiquetas

Ubicación:

```text
src/etiquetas/
```

Administra la información de las etiquetas utilizadas para clasificar las tarjetas dentro de los tableros.

### 6.8. Módulo de historial

Ubicación:

```text
src/historial/
```

Permite registrar y consultar eventos asociados a las operaciones realizadas dentro del sistema.

El historial proporciona trazabilidad sobre las actividades y modificaciones relevantes.

### 6.9. Módulo de base de datos

Ubicación:

```text
src/database/
```

Administra la configuración de TypeORM y la conexión con PostgreSQL mediante variables de entorno.

### 6.10. Componentes comunes

Ubicación:

```text
src/common/
```

Contiene funcionalidades utilizadas por diferentes módulos.

| Archivo | Responsabilidad |
|---|---|
| permisos.service.ts | Validación de roles y permisos. |
| contrasena-a8.ts | Validación de requisitos de contraseña. |
| correo-acceso.ts | Envío de códigos de acceso. |
| correo-cuenta-a8.ts | Correos de recuperación e invitaciones. |
| correos-a6.ts | Procesamiento de notificaciones y correos pendientes. |
| transporte-correo.ts | Selección del transporte SMTP o HTTPS. |
| limpieza-archivados.ts | Ejecución periódica de la política de retención. |

## 7. API REST

La comunicación con el frontend se realiza mediante solicitudes HTTP y respuestas estructuradas en JSON.

### 7.1. Métodos HTTP

| Método | Propósito |
|---|---|
| GET | Consultar información. |
| POST | Crear recursos o ejecutar operaciones específicas. |
| PATCH | Modificar parcialmente un recurso. |
| PUT | Actualizar información o conjuntos de relaciones. |
| DELETE | Eliminar determinadas relaciones o elementos permitidos. |

No todas las operaciones de eliminación utilizan DELETE. El sistema emplea operaciones de archivo y purga lógica para conservar la información y el historial.

### 7.2. Endpoints de autenticación

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /usuarios | Registrar un usuario. |
| POST | /auth/login | Iniciar sesión. |
| POST | /auth/verificar | Validar un código de acceso. |
| POST | /auth/recuperar | Solicitar recuperación de contraseña. |
| POST | /auth/restablecer | Establecer una nueva contraseña. |
| POST | /auth/logout | Cerrar y revocar la sesión. |
| GET | /auth/yo | Consultar el usuario autenticado. |

### 7.3. Endpoints de invitaciones

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /auth/invitaciones | Generar una invitación. |
| POST | /auth/invitaciones/aceptar | Aceptar una invitación. |
| GET | /auth/invitaciones/:tableroId | Consultar invitaciones pendientes. |
| POST | /auth/invitaciones/:tableroId/:id/cancelar | Cancelar una invitación. |

### 7.4. Endpoints de tableros

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /tableros | Consultar tableros del usuario. |
| POST | /tableros | Crear un tablero. |
| GET | /tableros/:id | Consultar el detalle de un tablero. |
| PATCH | /tableros/:id | Modificar el tablero. |
| PATCH | /tableros/:id/archivar | Archivar el tablero. |
| PATCH | /tableros/:id/restaurar | Restaurar el tablero. |
| PATCH | /tableros/:id/papelera | Enviar a la papelera. |
| PATCH | /tableros/:id/recuperar | Recuperar desde la papelera. |
| PATCH | /tableros/:id/purgar | Realizar purga lógica. |
| PATCH | /tableros/:id/lista-final | Configurar la lista final. |

### 7.5. Endpoints de perfil

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /tableros/perfil | Consultar el perfil. |
| PATCH | /tableros/perfil | Actualizar el perfil. |
| PATCH | /tableros/perfil/contrasena | Cambiar la contraseña. |

### 7.6. Endpoints de miembros

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /tableros/:tableroId/miembros | Consultar participantes. |
| POST | /tableros/:tableroId/miembros | Incorporar un miembro. |
| PATCH | /tableros/:tableroId/miembros/:usuarioId | Modificar el rol. |
| DELETE | /tableros/:tableroId/miembros/:usuarioId | Eliminar un miembro. |

### 7.7. Endpoints de listas

La ruta base del módulo es:

```text
/tableros/:tableroId/listas
```

| Método | Ruta relativa | Descripción |
|---|---|---|
| GET | / | Consultar listas. |
| POST | / | Crear una lista. |
| PATCH | /:listaId | Actualizar una lista. |
| PATCH | /:listaId/reordenar | Modificar la posición. |
| PATCH | /:listaId/archivar | Archivar una lista. |
| POST | /:listaId/copiar | Copiar una lista. |
| PATCH | /:listaId/mover-todas | Mover tarjetas de la lista. |
| PATCH | /:listaId/ordenar-tarjetas | Ordenar tarjetas. |
| PATCH | /:listaId/restaurar | Restaurar una lista. |

### 7.8. Endpoints de tarjetas

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /listas/:listaId/tarjetas | Crear una tarjeta. |
| GET | /tarjetas/:id | Consultar una tarjeta. |
| PATCH | /tarjetas/:id | Modificar una tarjeta. |
| PATCH | /tarjetas/:id/mover | Mover una tarjeta. |
| PATCH | /tarjetas/:id/reordenar | Modificar su posición. |
| POST | /tarjetas/:id/copiar | Copiar una tarjeta. |
| PUT | /tarjetas/:id/responsables | Actualizar responsables. |
| PUT | /tarjetas/:id/etiquetas | Actualizar etiquetas. |

### 7.9. Endpoints de comentarios y checklists

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /tarjetas/:id/comentarios | Consultar comentarios. |
| POST | /tarjetas/:id/comentarios | Registrar comentarios. |
| POST | /tarjetas/:id/checklist | Crear un elemento. |
| POST | /tarjetas/:id/checklist/lote | Crear varios elementos. |
| PATCH | /tarjetas/:id/checklist/:itemId | Actualizar un elemento. |
| DELETE | /tarjetas/:id/checklist/:itemId | Eliminar un elemento. |

### 7.10. Endpoints de archivados

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /tableros/:id/tarjetas-archivadas | Consultar tarjetas archivadas. |
| PATCH | /tableros/:id/tarjetas/:tarjetaId/archivar | Archivar tarjeta. |
| PATCH | /tableros/:id/tarjetas/:tarjetaId/restaurar | Restaurar tarjeta. |
| PATCH | /tableros/:id/tarjetas/:tarjetaId/purgar | Purgar lógicamente una tarjeta. |
| PATCH | /tableros/:id/listas/:listaId/purgar | Purgar lógicamente una lista. |

Las tablas anteriores presentan los principales endpoints del sistema. Los parámetros, cuerpos de solicitud y respuestas exactas se encuentran definidos en los controladores, DTO y servicios correspondientes.

## 8. Modelo de datos

El sistema utiliza una base de datos relacional para representar la información de los diferentes módulos.

### 8.1. Entidades principales

| Entidad | Descripción |
|---|---|
| usuarios | Información de las cuentas. |
| tableros | Proyectos y espacios de trabajo. |
| miembros_tablero | Relación entre usuarios, tableros y roles. |
| listas | Columnas del tablero Kanban. |
| tarjetas | Actividades pertenecientes a las listas. |
| etiquetas | Clasificación de actividades. |
| tarjeta_etiquetas | Relación entre tarjetas y etiquetas. |
| tarjeta_responsables | Relación entre tarjetas y responsables. |
| checklist_items | Elementos de las listas de verificación. |
| comentarios | Información colaborativa de las tarjetas. |
| historial_eventos | Registro de operaciones relevantes. |

### 8.2. Tablas complementarias

| Tabla | Responsabilidad |
|---|---|
| wb_correos | Administración de correos pendientes. |
| wb_codigos_acceso | Códigos temporales de verificación. |
| wb_sesiones | Administración de sesiones. |
| wb_cumplimiento_estado | Seguimiento del estado de cumplimiento. |
| wb_recuperaciones | Solicitudes de recuperación de contraseña. |
| wb_limite_recuperacion | Control de solicitudes de recuperación. |
| wb_invitaciones_pendientes | Invitaciones pendientes de aceptación. |
| wb_auditoria_retencion | Registro de operaciones de retención. |

### 8.3. Diagrama conceptual de relaciones

```mermaid
erDiagram
    USUARIOS ||--o{ TABLEROS : crea
    USUARIOS ||--o{ MIEMBROS_TABLERO : participa
    TABLEROS ||--o{ MIEMBROS_TABLERO : contiene
    TABLEROS ||--o{ LISTAS : organiza
    LISTAS ||--o{ TARJETAS : contiene
    TABLEROS ||--o{ ETIQUETAS : dispone
    TARJETAS ||--o{ TARJETA_ETIQUETAS : clasifica
    ETIQUETAS ||--o{ TARJETA_ETIQUETAS : relaciona
    TARJETAS ||--o{ TARJETA_RESPONSABLES : asigna
    USUARIOS ||--o{ TARJETA_RESPONSABLES : responde
    TARJETAS ||--o{ CHECKLIST_ITEMS : contiene
    TARJETAS ||--o{ COMENTARIOS : recibe
    USUARIOS ||--o{ COMENTARIOS : escribe
    TABLEROS ||--o{ HISTORIAL_EVENTOS : registra
    USUARIOS ||--o{ WB_SESIONES : inicia
    USUARIOS ||--o{ WB_RECUPERACIONES : solicita
    TABLEROS ||--o{ WB_INVITACIONES_PENDIENTES : genera
```

El diagrama representa las relaciones conceptuales principales. Las columnas, restricciones y claves exactas deben consultarse en las entidades de TypeORM y las migraciones SQL.

## 9. Autenticación

El sistema utiliza JWT como mecanismo de identificación de las solicitudes autenticadas.

Las contraseñas se almacenan mediante hashes generados con bcryptjs.

### 9.1. Validación de credenciales

Durante el inicio de sesión:

1. El servidor recibe el correo y la contraseña.
2. Se consulta la cuenta correspondiente.
3. Se verifica el hash de la contraseña.
4. Se comprueba el estado de la cuenta.
5. Se determina si requiere verificación adicional.
6. Se genera una sesión confirmada cuando corresponde.

### 9.2. Flujo de autenticación

```mermaid
flowchart TD
    A[Inicio de sesion] --> B[Validar credenciales]
    B --> C{Credenciales validas?}
    C -->|No| D[Rechazar acceso]
    C -->|Si| E{Requiere codigo?}
    E -->|No| H[Crear sesion]
    E -->|Si| F[Enviar codigo por correo]
    F --> G{Codigo valido?}
    G -->|No| I[Rechazar verificacion]
    G -->|Si| H
    H --> J[Generar JWT]
    J --> K[Acceso autorizado]
```

### 9.3. Verificación adicional

Cuando la verificación se encuentra habilitada:

- El primer acceso requiere un código de correo.
- Los códigos tienen una vigencia de 10 minutos.
- Los códigos utilizados no deben reutilizarse.
- No se emite una sesión confirmada antes de completar la verificación requerida.
- Los accesos recientes pueden continuar sin solicitar un nuevo código.
- Después de 30 días sin acceso exitoso se requiere una nueva confirmación.
- El cambio o recuperación de contraseña invalida el periodo de acceso reciente.

La ventana de acceso reciente corresponde a la cuenta y no constituye un mecanismo de reconocimiento individual de dispositivos.

### 9.4. Administración de sesiones

Las sesiones se registran en la base de datos mediante la tabla `wb_sesiones`.

El sistema contempla:

- Identificación de sesiones.
- Validación del token.
- Control de vigencia.
- Revocación mediante cierre de sesión.
- Control de inactividad de 30 minutos.
- Invalidación de sesiones después de operaciones de seguridad.

El backend no depende exclusivamente de la existencia de un JWT para determinar la validez de una sesión.

## 10. Autorización y permisos

La autorización determina qué operaciones puede realizar un usuario autenticado.

Los permisos se verifican desde los servicios del backend, considerando la pertenencia al tablero, el rol asignado y el estado del recurso.

### 10.1. Matriz general de permisos

| Operación | Administrador | Miembro | Observador |
|---|:---:|:---:|:---:|
| Consultar tablero autorizado | Sí | Sí | Sí |
| Consultar tarjetas | Sí | Sí | Sí |
| Administrar miembros | Sí | No | No |
| Modificar roles | Sí | No | No |
| Administrar configuración del tablero | Sí | No | No |
| Crear y modificar tarjetas autorizadas | Sí | Sí | No |
| Archivar tarjetas autorizadas | Sí | Sí | No |
| Restaurar tarjetas autorizadas | Sí | Sí | No |
| Purgar tarjetas archivadas | Sí | No | No |
| Purgar listas archivadas | Sí | No | No |

La matriz resume los permisos principales. Cada operación también está sujeta a las condiciones específicas implementadas en los servicios.

### 10.2. Reglas de negocio

| Regla | Validación |
|---|---|
| RN01 | Unicidad del correo electrónico. |
| RN02 | Conservación de al menos un administrador. |
| RN03 | Un rol por usuario dentro de cada tablero. |
| RN04 | Cumplimiento del límite WIP. |
| RN05 | Conservación de elementos mediante archivo. |
| RN06 | Los responsables deben pertenecer al tablero. |
| RN07 | La pertenencia efectiva requiere una cuenta registrada. |
| RN08 | Acceso exclusivo a tableros autorizados. |
| RN09 | WIP no inferior a la cantidad de tarjetas activas. |
| RN10 | Protección del historial. |

Los controles visuales del frontend complementan estas validaciones, pero no sustituyen los controles del servidor.

## 11. Validación y manejo de errores

El backend utiliza DTO y validaciones globales para controlar los datos recibidos.

La configuración principal incorpora:

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    transform: true,
  }),
);
```

La opción `whitelist` permite eliminar propiedades que no se encuentran autorizadas por las validaciones del DTO.

La opción `transform` permite transformar los datos recibidos según los tipos y configuraciones correspondientes.

### 11.1. Códigos de respuesta HTTP

| Código | Significado |
|---|---|
| 200 | Solicitud procesada correctamente. |
| 201 | Recurso creado u operación POST satisfactoria. |
| 400 | Solicitud o datos inválidos. |
| 401 | Autenticación requerida o inválida. |
| 403 | Operación no autorizada. |
| 404 | Recurso no encontrado. |
| 409 | Conflicto con el estado o restricciones del recurso. |
| 500 | Error interno del servidor. |

Estos códigos representan las respuestas HTTP utilizadas habitualmente por la API. El código concreto depende del endpoint y de la excepción correspondiente.

## 12. Control WIP

El límite WIP permite controlar la cantidad máxima de tarjetas activas dentro de una lista.

Si existe un límite configurado, debe cumplirse la condición:

$$
N_{activas} \leq WIP
$$

Donde:

- N corresponde a la cantidad de tarjetas activas.
- WIP corresponde al límite establecido para la lista.

La condición se verifica durante las operaciones que pueden incrementar la cantidad de tarjetas activas, incluyendo la creación, movimiento y restauración.

Las operaciones que superan la capacidad permitida deben rechazarse sin modificar indebidamente los registros.

## 13. Planificación y cumplimiento

El backend administra la información temporal de las tarjetas, incluyendo fechas de inicio, vencimiento y recordatorios.

También contempla un estado de cumplimiento que puede actualizarse mediante:

- Confirmación manual.
- Finalización de los elementos de un checklist no vacío.

Las modificaciones de los elementos del checklist pueden actualizar el estado de cumplimiento mediante los mecanismos definidos en el esquema de PostgreSQL.

La lista final es configurable para cada tablero. El estado de cumplimiento no implica necesariamente que una tarjeta deba cambiar automáticamente de posición.

## 14. Archivo, restauración y retención

### 14.1. Archivo lógico

El archivo permite retirar elementos de la vista activa sin eliminar directamente sus registros.

Esta estrategia permite:

- Restaurar elementos.
- Conservar relaciones.
- Mantener información histórica.
- Evitar eliminaciones accidentales.

### 14.2. Restauración

Antes de restaurar una tarjeta se comprueba:

1. Que el usuario tenga permisos.
2. Que la tarjeta se encuentre archivada.
3. Que no haya sido purgada.
4. Que la lista correspondiente permita su restauración.
5. Que exista capacidad disponible según el WIP.

### 14.3. Purga lógica

La purga lógica retira elementos archivados de las opciones habituales de recuperación, conservando los registros necesarios para mantener la trazabilidad.

No equivale a una eliminación física mediante DROP o DELETE de todas las filas relacionadas.

### 14.4. Retención automática

El archivo `limpieza-archivados.ts` administra la ejecución periódica del mecanismo de retención.

La política contempla:

| Parámetro | Configuración |
|---|---|
| Elementos | Listas y tarjetas archivadas. |
| Periodo de retención | 30 días. |
| Intervalo de comprobación | 1 hora. |
| Activación | ARCHIVE_AUTO_PURGE=true |
| Estado predeterminado | Desactivado. |
| Tipo de operación | Purga lógica. |

El proceso realiza una comprobación al iniciar y posteriormente ejecuta ciclos periódicos.

La operación utiliza la función de PostgreSQL:

```sql
SELECT public.wb_purgar_archivados() AS total;
```

El proceso evita ejecuciones simultáneas dentro de la misma instancia y controla los errores para no interrumpir el funcionamiento del servidor.

Los tableros no forman parte de esta política automática de retención.

## 15. Servicio de correo electrónico

El backend contempla dos mecanismos de transporte de correo.

| Proveedor | Entorno previsto | Protocolo |
|---|---|---|
| Gmail mediante Nodemailer | Desarrollo local | SMTP sobre TLS |
| Brevo API | Despliegue | HTTPS |

### 15.1. Funcionalidades

El correo electrónico se utiliza para:

- Enviar códigos de acceso.
- Enviar enlaces de recuperación.
- Enviar invitaciones.
- Procesar recordatorios.
- Notificar eventos de cumplimiento.

### 15.2. Arquitectura del transporte

```mermaid
flowchart TD
    A[Servicio del backend] --> B[Transporte de correo]
    B --> C{MAIL_PROVIDER}
    C -->|smtp| D[Nodemailer]
    D --> E[Gmail SMTP]
    C -->|brevo| F[Solicitud HTTPS]
    F --> G[Brevo API]
    E --> H[Destinatario autorizado]
    G --> H
```

El archivo `transporte-correo.ts` permite utilizar un transporte común para las funcionalidades que requieren envío de mensajes.

El proveedor se selecciona mediante variables de entorno.

### 15.3. Seguridad del correo

- Las credenciales se almacenan fuera del código fuente.
- Los destinatarios pueden restringirse mediante configuración.
- Los códigos y enlaces tienen una vigencia limitada.
- Los errores de envío se procesan desde el servidor.
- Los enlaces deben utilizar la dirección correspondiente al entorno.

La conexión SMTP y la recepción de determinados mensajes fueron comprobadas localmente.

El envío mediante Brevo superó comprobaciones aisladas, pero todavía requiere validación real en el entorno desplegado.

## 16. Migraciones SQL

Las migraciones se encuentran en:

```text
backend/sql/
```

| Archivo | Propósito |
|---|---|
| 001_listas_color.sql | Personalización de listas. |
| 002_planificacion_papelera.sql | Planificación y papelera. |
| 003_cierre_a6.sql | Cumplimiento y lista final. |
| 004_cuentas_notificaciones.sql | Cuentas, sesiones y notificaciones. |
| 005_perfil_recuperacion_invitaciones.sql | Perfil, recuperación e invitaciones. |
| 006_acceso_archivados.sql | Acceso reciente y archivados. |
| 007_retencion_archivados.sql | Retención automática. |

Las migraciones incluyen modificaciones de columnas, restricciones, tablas, funciones y disparadores.

Estas modificaciones son incrementales y requieren un esquema inicial compatible.

Las siete migraciones fueron verificadas en Testing A5. Su aplicación en otros entornos debe realizarse siguiendo la [guía de despliegue](../../docs/DESPLIEGUE.md).

## 17. Configuración mediante variables de entorno

El backend utiliza variables de entorno para separar la configuración del código fuente.

### 17.1. Variables de servidor y persistencia

| Variable | Propósito |
|---|---|
| PORT | Puerto del servidor. |
| DB_HOST | Host de PostgreSQL. |
| DB_PORT | Puerto de PostgreSQL. |
| DB_USER | Usuario de conexión. |
| DB_PASSWORD | Contraseña de conexión. |
| DB_NAME | Nombre de la base de datos. |
| DB_SYNC | Control de sincronización automática. |
| DB_SSL | Configuración de conexión protegida. |
| JWT_SECRET | Clave utilizada para firmar tokens. |
| CORS_ORIGINS | Orígenes autorizados del frontend. |

### 17.2. Variables de correo y seguridad

| Variable | Propósito |
|---|---|
| MAIL_ENABLED | Activar o desactivar el correo. |
| MAIL_PROVIDER | Seleccionar SMTP o Brevo. |
| MAIL_USER | Dirección del remitente. |
| MAIL_APP_PASSWORD | Contraseña de aplicación para Gmail. |
| BREVO_API_KEY | Clave de acceso a Brevo. |
| MAIL_ALLOWED_RECIPIENTS | Destinatarios autorizados. |
| MAIL_ALLOW_ALL | Control del envío general. |
| MAIL_APP_URL | Dirección del frontend utilizada en enlaces. |
| AUTH_REQUIRE_EMAIL_CODE | Activar la verificación adicional. |
| ARCHIVE_AUTO_PURGE | Activar la retención automática. |

La configuración de referencia se encuentra en el archivo:

```text
backend/.env.example
```

El archivo `.env.example` no debe contener credenciales reales.

El archivo `.env` utilizado localmente debe mantenerse excluido del control de versiones.

## 18. Instalación y ejecución local

### 18.1. Instalación de dependencias

Desde la raíz del repositorio:

```bash
npm --prefix backend ci --include=dev
```

### 18.2. Configuración

Crear un archivo `.env` a partir de la plantilla `.env.example`.

Completar las variables correspondientes a la base de datos y los servicios utilizados.

Verificar que el esquema de PostgreSQL sea compatible con la versión del código.

### 18.3. Ejecución en desarrollo

```bash
npm --prefix backend run start:dev
```

Dirección local predeterminada:

```text
http://localhost:3000
```

### 18.4. Compilación

```bash
npm --prefix backend run build
```

### 18.5. Ejecución de producción

```bash
npm --prefix backend run start:prod
```

En PowerShell puede utilizarse npm.cmd en lugar de npm.

## 19. Configuración para despliegue

El backend se encuentra preparado para ejecutarse como un servicio web independiente.

La configuración principal contempla:

- Puerto proporcionado mediante la variable PORT.
- Escucha en la interfaz 0.0.0.0.
- Configuración de CORS mediante variables de entorno.
- Conexión protegida con PostgreSQL.
- Sincronización automática deshabilitada en el entorno de demostración.
- Transporte de correo mediante HTTPS.

El procedimiento completo de publicación se encuentra en:

[Guía de despliegue](../../docs/DESPLIEGUE.md)

La configuración fue incorporada al código y compilada correctamente. Su funcionamiento integral en Render permanece pendiente de validación.

## 20. Pruebas y validaciones

Durante la integración del backend se realizaron comprobaciones relacionadas con:

- Autenticación.
- Validación de contraseñas.
- Recuperación de cuentas.
- Invitaciones.
- Permisos.
- Archivo y restauración.
- Retención automática.
- Transporte de correo.
- Migraciones SQL.
- Dependencias de producción.

| Comprobación | Resultado registrado |
|---|---|
| Compilación de NestJS | Satisfactoria |
| Auditoría de producción del backend | 0 vulnerabilidades reportadas |
| Migraciones en Testing A5 | 7 de 7 aplicadas |
| Comprobaciones aisladas del proyecto | 46 de 46 satisfactorias |
| Conexión SMTP | Comprobada localmente |
| Integración real con Brevo | Pendiente |
| Despliegue público | Pendiente |

Las 46 comprobaciones corresponden al conjunto de scripts de integración del proyecto y no representan una medición exclusiva de cobertura del backend.

Los resultados detallados se encuentran en:

[Informe de pruebas](../../docs/PRUEBAS.md)

## 21. Consideraciones de seguridad

Para mantener la protección del servidor se deben considerar las siguientes prácticas:

- No almacenar credenciales reales en GitHub.
- No utilizar las credenciales del propietario de PostgreSQL como usuario habitual de la aplicación.
- Mantener restringidos los permisos de base de datos.
- Utilizar HTTPS en el entorno publicado.
- Mantener CORS limitado a los orígenes autorizados.
- Validar las solicitudes desde el servidor.
- Utilizar contraseñas seguras y claves JWT independientes.
- No registrar tokens, contraseñas ni códigos vigentes en los logs.
- Ejecutar migraciones mediante procedimientos controlados.
- Utilizar exclusivamente datos ficticios durante la demostración.

La auditoría de dependencias y las pruebas aisladas no sustituyen una revisión integral de seguridad.

## 22. Limitaciones

- La disponibilidad del servidor depende de la infraestructura seleccionada.
- Los planes gratuitos pueden suspender la ejecución del backend.
- Los recordatorios y la retención automática requieren que el servidor se encuentre disponible.
- El proveedor de correo debe estar correctamente configurado.
- Las migraciones requieren un esquema inicial compatible.
- La validación de rendimiento y aceptación debe completarse después del despliegue.

## 23. Mantenimiento

Para modificar el backend se recomienda:

1. Crear o utilizar una rama de trabajo.
2. Identificar el módulo correspondiente.
3. Actualizar los DTO, servicios y entidades requeridos.
4. Incorporar migraciones cuando sea necesario.
5. Mantener las validaciones de permisos.
6. Ejecutar compilaciones y pruebas.
7. Documentar las modificaciones.
8. Integrar los cambios mediante un Pull Request.

Las modificaciones del esquema deben realizarse primero en entornos de pruebas autorizados.

## 24. Conclusiones

El backend de WorkBoard proporciona una arquitectura modular que permite administrar la lógica de negocio y la persistencia de una plataforma colaborativa basada en Kanban.

La utilización de NestJS, TypeScript, TypeORM y PostgreSQL permite organizar las responsabilidades del sistema y mantener una separación entre los datos, las solicitudes y las operaciones de negocio.

Los mecanismos de autenticación, autorización, validación y administración de sesiones contribuyen a proteger los recursos de la aplicación.

La incorporación de migraciones, transporte de correo y retención automática permite ampliar las funcionalidades sin abandonar la estructura principal del servidor.

La validación definitiva requiere comprobar la integración de todos los servicios en el entorno desplegado y ejecutar las pruebas de aceptación establecidas.

## 25. Documentación relacionada

- [README principal](../../README.md)
- [Informe general del proyecto](../../docs/Informe.md)
- [Correcciones generales](../../docs/correccion.md)
- [Guía de despliegue](../../docs/DESPLIEGUE.md)
- [Informe de pruebas](../../docs/PRUEBAS.md)
- [Correcciones del backend](correccion.md)
- [Informe técnico del frontend](../../frontend/docs/Informe.md)

## 26. Referencias

- [NestJS](https://docs.nestjs.com/)
- [TypeScript](https://www.typescriptlang.org/docs/)
- [Node.js](https://nodejs.org/docs/)
- [TypeORM](https://typeorm.io/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [Neon](https://neon.com/docs/)
- [Nodemailer](https://nodemailer.com/)
- [Brevo API](https://developers.brevo.com/)
- [JSON Web Token](https://jwt.io/)
- [Render](https://render.com/docs)
